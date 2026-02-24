import { nanoid } from "nanoid";
import mongoose from "mongoose";
import { UserModel } from "./model.js";
import {
  validateSignUpInputs,
  validateSignInInputs,
  validateForgotPassword,
  validateResetPassword,
  validateChangePassword,
  validateResetToken,
  validateEmailResend,
  validateUpdateProfile,
  validateGetAllContractors,
  validateSignUpByMagicLinkInputs,
  validateMagicTokenInputs,
} from "./validation.js";

import {
  countUsersByCondition,
  createUser,
  getUserByConditions,
  updateUser,
  updateUserByCondition,
  getUserStatistics,
  getUserProfileWithStats,
} from "./services.js";

import {
  apiError,
  generateToken,
  generateRefreshToken,
  generateUniqueUsername,
  verifyJwtToken,
  sendVerificationEmail,
} from "../../utils/index.js";
import { MESSEGES } from "../../constants/index.js";
import { config } from "../../config/index.js";
import { uploadFilesToS3 } from "../../utils/aws-s3.js";
import {
  MAGIC_LINK_USER_PASSWORD,
  PROJECT_STATE,
  PROJECT_STATUS,
} from "../../constants/defaultConstants.js";
import { validateCreateProject } from "../projects/validation.js";
import {
  createContractorNotifications,
  createProject,
  getallProjectByConditions,
  getProjectByConditions,
} from "../projects/services.js";
import { sendEmailToAllAvailableContractors } from "../../utils/func.js";
import { createNotification } from "../activity-notifcations/services.js";
import { ProjectModel } from "../projects/model.js";

export const signUp = async (req, res, next) => {
  try {
    const validationResult = validateSignUpInputs(req.body);
    if (validationResult?.error) {
      return next(apiError.badRequest(validationResult?.msg, "signUp"));
    }

    const { firstName, lastName, email, password, accountType, timezone } =
      req.body;
    const fullName = `${firstName} ${lastName}`;
    const username = await generateUniqueUsername(fullName);

    const resetToken = nanoid(100);
    const resetTokenExpiry = config.resetTokenExpiryTime();

    const userData = {
      firstName,
      lastName,
      fullName,
      username,
      email,
      password,
      accountType: accountType || "client",
      timezone: timezone || "UTC",
      resetToken,
      resetTokenExpiry,
    };

    const user = await createUser(userData, next);
    if (!user) {
      throw next(apiError.badRequest(MESSEGES.USER_CREATION_FAILED, "signup"));
    }

    // Send verification email
    await sendVerificationEmail(user, resetToken, "accountVerification", next);

    return res.status(201).send({
      isSuccess: true,
      message: MESSEGES.EMAIL_SENT,
      data: { email: email },
    });
  } catch (error) {
    console.log(error);
    return next(apiError.internal(error, "signup"));
  }
};

const signupWithMagicLink = async (req, res, next) => {
  let user = null;
  let project = null;
  const { userInfo, projectInfo } = req.body;

  try {
    // just checking the firstName, lastName and email are not empty
    const validationResult = validateSignUpByMagicLinkInputs(userInfo);
    if (validationResult?.error) {
      return next(apiError.badRequest(validationResult?.msg, "magicSignUp"));
    }

    const { firstName, lastName, email } = userInfo;
    user = await UserModel.findOne({ email });

    if (user) {
      return res.status(200).send({
        isSuccess: false,
        message: "Email already exists. Please login to create a project.",
      });
    }

    const fullName = `${firstName} ${lastName}`;
    const username = await generateUniqueUsername(fullName);

    user = await UserModel.create({
      firstName,
      lastName,
      fullName,
      username,
      email,
      accountType: "client",
      timezone: "UTC",
      resetToken: nanoid(100),
      resetTokenExpiry: config.resetTokenExpiryTime(),
      password: MAGIC_LINK_USER_PASSWORD,
    });
    //  console.log(`${config.frontEndUrl}auth/email-signup?token=${user.resetToken}`)
    await sendVerificationEmail(
      user,
      user.resetToken,
      "loginByMagicLink",
      next
    );
  } catch (error) {
    console.error(error);
    return next(apiError.internal(error, "magicSignUp"));
  }

  // there are two check that are required before creating a project
  // 1. check if the user is authorized
  // 2. check if the user is client
  // both conditions are true at this point because user is authorized and will be client

  try {
    const validationResult = validateCreateProject(projectInfo);
    if (validationResult.error) {
      return next(
        apiError.badRequest(validationResult.msg, "createProjectByMagicLink")
      );
    }

    const userId = new mongoose.Types.ObjectId(user._id);

    const projectData = {
      ...projectInfo,
      ownerId: userId,
      referralId: projectInfo.referralId || null,
      state: PROJECT_STATE.OPEN,
      status: PROJECT_STATUS.DRAFT,
      publishedAt: new Date(),
    };

    project = await createProject(projectData, next);

    // Create notification for project creation
    await createNotification(
      {
        type: "PROJECT_CREATION",
        projectId: project._id,
        message: `Your project "${project.title}" has been created successfully`,
        actionLink: `/projects/${project._id}`,
        userId: userId,
      },
      next
    ).catch((error) => console.error("Failed to create notification:", error));

    // Create notifications for contractors (moved to service layer)
    createContractorNotifications(project).catch((error) =>
      console.error("Error in contractor notification process:", error)
    );
  } catch (error) {
    console.log(error);
    return next(apiError.internal(error, "createProjectByMagicLink"));
  }

  return res.status(200).send({
    isSuccess: true,
    message: "User and project is created. And magic link sent to email.",
    data: { email: user.email },
  });
};

export const verifyMagicToken = async (req, res, next) => {
  try {
    // just checking the token is not empty
    const validationResult = validateMagicTokenInputs(req.query);
    if (validationResult?.error) {
      return next(apiError.badRequest(validationResult?.msg, "magicSignUp"));
    }
    const { token } = req.query;

    let existingUser = await UserModel.findOne({ resetToken: token });

    if (!existingUser) {
      return next(apiError.badRequest("Invalid token", "magicLoginVerify"));
    }

    existingUser.accountVerificationMethods.isEmailVerified = true;
    existingUser.isAccountEnable = true;
    await existingUser.save();


    const draftProject = await getallProjectByConditions(
      { ownerId: existingUser._id, status: PROJECT_STATUS.DRAFT },)

    await ProjectModel.updateMany(
      { ownerId: existingUser._id, status: PROJECT_STATUS.DRAFT },
      { $set: { status: PROJECT_STATUS.PUBLISHED } }
    );

    if (draftProject?.length) {
      // Process each draft project asynchronously
      const emailPromises = draftProject?.map(async (project) => {
        try {
          // Send email to contractors
          await sendEmailToAllAvailableContractors(project, existingUser).catch((error) =>
            console.error("Failed to send emails to contractors:", error)
          );

          // Send confirmation email to project owner
          await sendVerificationEmail(
            { email: existingUser.email, fullName: existingUser.fullName },
            {
              projectName: project.title,
              projectDescription: project.description,
              projectId: project._id,
              urgency: project.urgency || "Standard",
              projectType: project.project_type || "General",
            },
            "clientProjectCreated",
            next
          ).catch((error) =>
            console.error(
              "Failed to send confirmation email to project owner:",
              error
            )
          );
        } catch (error) {
          console.error(`Error processing emails for project ${project._id}:`, error);
        }
      });
      // Wait for all email operations to complete
      await Promise.allSettled(emailPromises);
    }

    existingUser = existingUser.toObject({ getters: true });

    // Generate tokens
    const authToken = await generateToken({
      username: existingUser?.username,
      email: existingUser?.email,
    });
    const refreshToken = await generateRefreshToken({
      username: existingUser?.username,
      email: existingUser?.email,
    });

    // Remove sensitive data
    delete existingUser.password;
    delete existingUser.resetToken;
    delete existingUser.resetTokenExpiry;

    return res.status(200).send({
      isSuccess: true,
      message: MESSEGES.SIGNIN_SUCCESSFULL,
      token: authToken,
      refreshToken,
      data: { ...existingUser, passwordExists: false },
    });
  } catch (error) {
    console.error(error);
    return next(apiError.internal(error, "magicLoginVerify"));
  }
};

export const signIn = async (req, res, next) => {
  try {
    let { password, username } = req.body;

    const validationResult = validateSignInInputs(req.body);
    if (validationResult?.error) {
      return next(apiError.badRequest(validationResult?.msg, "signin"));
    }

    let existingUser = await getUserByConditions(
      { $or: [{ email: username }, { username }] },
      "-__v"
    );

    if (!existingUser) {
      return next(apiError.badRequest(MESSEGES.USER_DOES_NOT_EXIST, "signin"));
    }

    if (!existingUser?.accountVerificationMethods?.isEmailVerified) {
      return next(apiError.badRequest(MESSEGES.EMAIL_NOT_VERIFIED, "signin"));
    }

    if (!existingUser?.isAccountEnable) {
      return next(apiError.badRequest(MESSEGES.ACCOUNT_NOT_ACTIVE, "signin"));
    }

    const match = await existingUser?.checkPassword(password);
    if (!match) {
      return next(apiError.badRequest(MESSEGES.PASSWORD_INVALID, "signin"));
    }

    existingUser = existingUser.toObject({ getters: true });

    // Generate tokens
    const token = await generateToken({
      username: existingUser?.username,
      email: existingUser?.email,
    });
    const refreshToken = await generateRefreshToken({
      username: existingUser?.username,
      email: existingUser?.email,
    });

    // Remove sensitive data
    delete existingUser.password;
    delete existingUser.resetToken;
    delete existingUser.resetTokenExpiry;

    return res.status(200).send({
      isSuccess: true,
      message: MESSEGES.SIGNIN_SUCCESSFULL,
      token,
      refreshToken,
      data: { ...existingUser, passwordExists: true },
    });
  } catch (error) {
    console.log(error);
    return next(apiError.internal(error, "signin"));
  }
};

export const verifyEmail = async (req, res, next) => {
  try {
    const token = req.params.token;
    const user = await getUserByConditions({
      resetToken: token,
      resetTokenExpiry: { $gt: Date.now() },
    });

    if (!user) {
      return next(
        apiError.badRequest(MESSEGES.EMAIL_VERIFICATION_FAILED, "verifyToken")
      );
    }

    user.accountVerificationMethods.isEmailVerified = true;
    user.isAccountEnable = true;
    user.resetToken = undefined;
    user.resetTokenExpiry = undefined;

    await user.save();

    res.json({ isSuccess: true, message: MESSEGES.VERIFICATION_SUCCESSFULL });
  } catch (error) {
    console.log(error);
    return next(apiError.internal(error, "verifyToken"));
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const validationResult = validateForgotPassword(req.body);
    if (validationResult.error)
      return next(apiError.badRequest(validationResult?.msg, "forgotPassword"));

    const { username } = req.body;
    let user = await getUserByConditions(
      { $or: [{ email: username }, { username }] },
      "-__v"
    );

    if (!user) {
      return next(
        apiError.badRequest(MESSEGES.USER_DOES_NOT_EXIST, "forgotPassword")
      );
    }

    const resetToken = nanoid(100);
    const resetTokenExpiry = config.resetTokenExpiryTime();

    await updateUser({ userId: user._id, resetToken, resetTokenExpiry });

    await sendVerificationEmail(
      user,
      resetToken,
      "accountForgotPassword",
      next
    );

    return res.status(201).send({
      isSuccess: true,
      message: MESSEGES.EMAIL_SENT,
      data: { email: req.body?.username },
    });
  } catch (error) {
    console.log(error);
    return next(apiError.internal(error, "forgotPassword"));
  }
};

export const verifyResetToken = async (req, res, next) => {
  try {
    const token = req.params.token;

    const user = await UserModel.findOne({ resetToken: token });
    if (!user) {
      return next(
        apiError.badRequest(MESSEGES.USER_DOES_NOT_EXIST, "resetTokenVerify")
      );
    }

    if (user.resetTokenExpiry < Date.now()) {
      return next(
        apiError.badRequest(
          MESSEGES.VARIFICATION_TOKEN_EXPIRE,
          "resetTokenVerify"
        )
      );
    }

    const resetToken = nanoid(100);
    const resetTokenExpiry = config.resetTokenExpiryTime();

    user.resetToken = resetToken;
    user.resetTokenExpiry = resetTokenExpiry;

    await user.save();
    res.json({ isSuccess: true, message: MESSEGES.TOKEN_VERIFY_SUCCESS });
  } catch (error) {
    console.log(error);
    return next(apiError.internal(error, "verifyResetToken"));
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const token = req.params?.token || "";
    const validationResult = validateResetPassword({ ...req.body, token });
    if (validationResult.error)
      return next(apiError.badRequest(validationResult?.msg, "forgotPassword"));

    const user = await getUserByConditions({
      resetToken: token,
      resetTokenExpiry: { $gt: Date.now() },
    });

    if (!user) {
      return next(
        apiError.badRequest(MESSEGES.USER_DOES_NOT_EXIST, "resetTokenVerify")
      );
    }

    await updateUser({ userId: user._id, password: req.body.password });

    user.resetToken = null;
    user.resetTokenExpiry = null;
    user.isEmailVerified = true;

    await user.save();

    return res
      .status(201)
      .send({ isSuccess: true, message: MESSEGES.PASSWORD_RESET_SUCCESS });
  } catch (error) {
    console.log(error);
    return next(apiError.internal(error, "forgotPassword"));
  }
};

export const verifyToken = async (req, res, next) => {
  try {
    return res.json({
      isSuccess: true,
      message: MESSEGES.TOKEN_VERIFY_SUCCESS,
    });
  } catch (error) {
    console.log(error);
    return next(apiError.badRequest("token not valid", "verifyToken"));
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const validationResult = validateChangePassword(req.body);
    if (validationResult.error)
      return next(apiError.badRequest(validationResult?.msg, "changePassword"));

    const { newPassword } = req.body;

    const user = await getUserByConditions({ _id: req.userId });

    if (!user) {
      return next(
        apiError.badRequest(MESSEGES.USER_DOES_NOT_EXIST, "changePassword")
      );
    }

    // No longer checking the current password
    await updateUser({ userId: user._id, password: newPassword });

    return res
      .status(201)
      .send({ isSuccess: true, message: MESSEGES.PASSWORD_RESET_SUCCESS });
  } catch (error) {
    console.log(error);
    return next(apiError.internal(error, "changePassword"));
  }
};

export const verifyRefreshToken = async (req, res, next) => {
  try {
    const validationResult = validateResetToken(req.body);
    if (validationResult.error)
      return next(apiError.badRequest(validationResult?.msg, "changePassword"));

    const { refreshToken } = req.body;
    if (!refreshToken) {
      return next(
        apiError.badRequest(
          MESSEGES.AUTHORIZATION_TOKEN_NOT_FOUND,
          "verifyRefreshToken"
        )
      );
    }

    const decodeRefreshToken = await verifyJwtToken(refreshToken);

    if (decodeRefreshToken?.exp < Math.floor(Date.now() / 1000)) {
      return next(
        apiError.badRequest(
          MESSEGES.REFRESH_TOKEN_EXPIRED,
          "verifyRefreshToken"
        )
      );
    }

    const user = await getUserByConditions({
      email: decodeRefreshToken?.email,
    });

    if (!user) {
      return next(
        apiError.badRequest(MESSEGES.USER_DOES_NOT_EXIST, "verifyRefreshToken")
      );
    }

    const token = await generateToken({
      username: user?.username,
      email: user?.email,
    });

    return res.status(201).send({
      isSuccess: true,
      message: MESSEGES.NEW_TOKEN_GENERATE_SUCCESS,
      token,
    });
  } catch (error) {
    console.log(error.message);
    return next(
      apiError.badRequest(
        error?.message === "jwt expired"
          ? MESSEGES.REFRESH_TOKEN_EXPIRED
          : MESSEGES.TOKEN_NOT_VERIFIED,
        "verifyRefreshToken"
      )
    );
  }
};

export const emailResend = async (req, res, next) => {
  try {
    const { email } = req.body;
    const type = req.query.type;

    const validationResult = validateEmailResend(req.body);
    if (validationResult.error)
      return next(
        apiError.badRequest(validationResult?.msg, "emailVerificationResend")
      );

    const user = await getUserByConditions({ email });

    if (!user) {
      return next(
        apiError.badRequest(
          MESSEGES.USER_DOES_NOT_EXIST,
          "emailVerificationResend"
        )
      );
    }

    const resetToken = nanoid(100);
    const resetTokenExpiry = config.resetTokenExpiryTime();

    user.resetToken = resetToken;
    user.resetTokenExpiry = resetTokenExpiry;
    user.save();

    let templateType;

    if (type === "reset-password") {
      templateType = "accountForgotPassword";
    } else if (type === "email-verify") {
      templateType = "accountVerification";
    }

    await sendVerificationEmail(user, resetToken, templateType, next);

    return res
      .status(201)
      .send({ isSuccess: true, message: MESSEGES.EMAIL_VERIFICATION_LINK });
  } catch (error) {
    console.log(error.message);
    return next(apiError.internal(error?.message, "emailVerificationResend"));
  }
};

/**
 * Update user profile settings
 * Allows updating personal details, profile info, and other settings
 */
export const updateProfile = async (req, res, next) => {
  try {
    const validationResult = validateUpdateProfile(req.body);
    if (validationResult.error) {
      return next(apiError.badRequest(validationResult.msg, "updateProfile"));
    }

    const userId = req.userId;
    const user = await getUserByConditions({ _id: userId });

    if (!user) {
      return next(
        apiError.badRequest(MESSEGES.USER_DOES_NOT_EXIST, "updateProfile")
      );
    }

    const updateData = { ...req.body };

    if (updateData.firstName || updateData.lastName) {
      const firstName = updateData.firstName || user.firstName;
      const lastName = updateData.lastName || user.lastName;
      updateData.fullName = `${firstName} ${lastName}`;
    }

    const updatedUser = await updateUser({ userId, ...updateData }, next);
    if (!updatedUser) {
      return next(
        apiError.badRequest("Failed to update profile", "updateProfile")
      );
    }

    const userData = updatedUser.toObject({ getters: true });
    delete userData.password;
    delete userData.resetToken;
    delete userData.resetTokenExpiry;

    return res.status(200).json({
      isSuccess: true,
      message: "Profile updated successfully",
      data: userData,
    });
  } catch (error) {
    console.log(error);
    return next(apiError.internal(error, "updateProfile"));
  }
};

export const uploadProfilePicture = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(
        apiError.badRequest("No image file provided", "uploadProfilePicture")
      );
    }

    const userId = req.userId;
    const user = await getUserByConditions({ _id: userId });

    if (!user) {
      return next(
        apiError.badRequest(
          MESSEGES.USER_DOES_NOT_EXIST,
          "uploadProfilePicture"
        )
      );
    }

    const dynamicPath = `public/users/${userId}/profile`;
    const [uploadedFile] = await uploadFilesToS3(req.file, dynamicPath);

    if (uploadedFile.error) {
      return next(
        apiError.internal(
          "Failed to upload image to S3",
          "uploadProfilePicture"
        )
      );
    }

    const thumbnailUrl = uploadedFile.Location;
    const updatedUser = await updateUser(
      {
        userId,
        thumbnailUrl,
      },
      next
    );

    if (!updatedUser) {
      return next(
        apiError.badRequest("Failed to update profile", "uploadProfilePicture")
      );
    }

    return res.status(200).json({
      isSuccess: true,
      message: "Profile picture updated successfully",
      data: {
        userId: updatedUser._id,
        thumbnailUrl,
      },
    });
  } catch (error) {
    console.error("Error uploading profile picture:", error);
    return next(apiError.internal(error.message, "uploadProfilePicture"));
  }
};

/**
 * Get all contractors with filtering options
 * Supports specialized formatting for select dropdowns
 */
export const getAllContractors = async (req, res, next) => {
  try {
    const validationResult = validateGetAllContractors(req.query);
    if (validationResult.error) {
      return next(
        apiError.badRequest(validationResult.msg, "getAllContractors")
      );
    }

    const { page, limit, status, skills, search, sort, forSelect } =
      validationResult.value;

    const skip = (page - 1) * limit;

    const query = {
      accountType: "contractor",
      isAccountEnable: true,
      "accountVerificationMethods.isEmailVerified": true,
    };

    if (status !== "all") {
      query.status = status;
    }

    if (skills) {
      const skillIds = skills.split(",").filter(Boolean);
      if (skillIds.length > 0) {
        query.skills = { $in: skillIds };
      }
    }

    if (search) {
      query.$or = [
        { fullName: { $regex: search, $options: "i" } },
        { shortBio: { $regex: search, $options: "i" } },
      ];
    }

    const selectFields = forSelect
      ? "fullName username _id thumbnailUrl "
      : "-email -password -resetToken -resetTokenExpiry -__v";

    const contractors = await UserModel.find(query)
      .skip(skip)
      .limit(parseInt(limit))
      .select(selectFields)
      .sort(sort);

    const totalContractors = await countUsersByCondition(query);

    const formattedData = forSelect
      ? contractors.map((c) => ({
          value: c._id,
          label: c.fullName,
        thumbnailUrl: c.thumbnailUrl || null,
        }))
      : contractors;

    return res.status(200).json({
      isSuccess: true,
      message: "Contractors fetched successfully",
      data: {
        contractors: formattedData,
        totalContractors,
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalContractors / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error("Error fetching contractors:", error);
    return next(apiError.internal(error.message, "getAllContractors"));
  }
};

/**
 * Get statistics for the current user based on their account type
 * For contractors: totalProjects, totalClients, completedProjects, activeProjects
 * For clients: totalPostedProjects, hireRate, completionRate
 */

export const getProfileById = async (req, res, next) => {
  try {
    const { userId , type  } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return next(
        apiError.badRequest(MESSEGES.INVALID_USER_ID, "getProfileById")
      );
    }

    // Determine select fields based on user type
    let selectQuery;
    if (type === "contractor") {
      selectQuery =
      "-__v -password -resetToken -resetTokenExpiry -email -roles -accountVerificationMethods -isAccountEnable";
    } else {
      selectQuery =
      "-__v -password -resetToken -resetTokenExpiry -roles -accountVerificationMethods -isAccountEnable -skills";
    }

    // Use the optimized service that fetches user profile and statistics in one operation
    const userData = await getUserProfileWithStats(
      userId,
      selectQuery
    );

    return res.status(200).json({
      isSuccess: true,
      message: "User profile fetched successfully",
      data: userData,
    });
  } catch (error) {
    console.error("Error fetching user profile:", error);
    return next(apiError.internal(error.message, "getProfileById"));
  }
};

export default {
  signUp,
  signupWithMagicLink,
  verifyMagicToken,
  signIn,
  verifyEmail,
  forgotPassword,
  verifyResetToken,
  verifyToken,
  resetPassword,
  changePassword,
  verifyRefreshToken,
  emailResend,
  updateProfile,
  uploadProfilePicture,
  getAllContractors,
  getProfileById,
};
