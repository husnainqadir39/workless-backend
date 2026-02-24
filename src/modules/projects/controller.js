import mongoose from "mongoose";
import {
  validateCreateProject,
  validateUpdateProject,
  validateProjectId,
  validateUpdateProjectStatus,
  validateProjectMessage,
  validateProjectMessagesQuery,
  validateHireContractor,
  validateProjectFilesQuery,
  validateProjectMessageEdit,
  validateProjectFileDelete,
} from "./validation.js";
import {
  createProject,
  updateProjectById,
  deleteProjectById,
  getAllProjects,
  getProjectByConditions,
  getProjectWithPopulation,
  countProjectsByCondition,
  addMessageToProject,
  getProjectStatistics,
  getProjectMessages,
  hireContractor,
  getProjectFiles,
  createContractorNotifications,
  updateMessageInProject,
  deleteProjectFileById,
} from "./services.js";
import {
  apiError,
  sendVerificationEmail,
  validateProjectQueryParams,
} from "../../utils/index.js";
import {
  MESSEGES,
  PROJECT_STATE,
  PROJECT_STATUS,
} from "../../constants/index.js";
import {
  emitProjectEditedMessage,
  emitProjectMessage,
} from "../../utils/socket.io.js";
import {
  getAllUserByConditions,
  getUserByConditions,
} from "../users/services.js";
import { sendEmailToAllAvailableContractors } from "../../utils/func.js";
import { createNotification } from "../activity-notifcations/services.js";
import { getReferralByCondition } from "../referral/services.js";
import { ADMIN_ACCOUNT_TYPE } from "../../constants/defaultConstants.js";

/**
 * Create a new project
 */
export const createProjectHandler = async (req, res, next) => {
  try {
    const validationResult = validateCreateProject(req.body);

    if (validationResult.error) {
      return next(apiError.badRequest(validationResult.msg, "createProject"));
    }

    const existingProject = await getProjectByConditions({
      title: req.body.title,
      ownerId: req.userId,
    });

    if (existingProject) {
      return next(
        apiError.badRequest(MESSEGES.PROJECT_ALREADY_EXISTS, "createProject")
      );
    }

    const referral = await getReferralByCondition({
      slug: req.body.referralId,
    });

    const projectData = {
      ...req.body,
      ownerId: req.userId,
      referralId: referral?._id || null,
      state: PROJECT_STATE.OPEN,
      status: PROJECT_STATUS.PUBLISHED,
      publishedAt: new Date(),
    };

    const project = await createProject(projectData, next);

    // Send email to contractors
    sendEmailToAllAvailableContractors(project, req.user).catch((error) =>
      console.error("Failed to send emails to contractors:", error)
    );

    // Send confirmation email to project owner
    sendVerificationEmail(
      { email: req.user.email, fullName: req.user.fullName },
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

    // Create notification for project creation
    await createNotification(
      {
        type: "PROJECT_CREATION",
        projectId: project._id,
        message: `Your project "${project.title}" has been created successfully`,
        actionLink: `/projects/${project._id}`,
        userId: req.userId,
      },
      next
    ).catch((error) => console.error("Failed to create notification:", error));

    // Create notifications for contractors (moved to service layer)
    createContractorNotifications(project).catch((error) =>
      console.error("Error in contractor notification process:", error)
    );

    return res.status(201).json({
      isSuccess: true,
      message: MESSEGES.PROJECT_CREATED_SUCCESS,
      data: project,
    });
  } catch (error) {
    console.log(error);
    return next(apiError.internal(error, "createProject"));
  }
};

export const updateProjectHandler = async (req, res, next) => {
  try {
    const validationResult = validateUpdateProject(req.body);

    if (validationResult.error) {
      return next(apiError.badRequest(validationResult.msg, "updateProject"));
    }

    const { projectId, ...updateData } = req.body;

    const condition = { _id: projectId }
    if (req.user.accountType !== ADMIN_ACCOUNT_TYPE) {
      condition['ownerId'] = req.userId
    }

    // Verify project exists and (belongs to the user or is an admin)
    const project = await getProjectByConditions(condition);

    if (!project) {
      return next(
        apiError.badRequest(MESSEGES.PROJECT_NOT_FOUND, "updateProject")
      );
    }

    const updatedProject = await updateProjectById(projectId, updateData, next);

    return res.status(200).json({
      isSuccess: true,
      message: MESSEGES.PROJECT_UPDATED_SUCCESS,
      data: updatedProject,
    });
  } catch (error) {
    console.log(error);
    return next(apiError.internal(error, "updateProject"));
  }
};

/**
 * Delete a project
 */
export const deleteProjectHandler = async (req, res, next) => {
  try {
    const validationResult = validateProjectId(req.params);

    if (validationResult.error) {
      return next(apiError.badRequest(validationResult.msg, "deleteProject"));
    }

    const { projectId } = req.params;

    const condition = { _id: projectId }
    if (req.user.accountType !== ADMIN_ACCOUNT_TYPE) {
      condition['ownerId'] = req.userId
    }
    const project = await getProjectByConditions(condition);

    if (!project) {
      return next(
        apiError.badRequest(MESSEGES.PROJECT_NOT_FOUND, "deleteProject")
      );
    }

    await deleteProjectById(projectId, next);

    return res.status(200).json({
      isSuccess: true,
      message: MESSEGES.PROJECT_DELETED_SUCCESS,
    });
  } catch (error) {
    console.log(error);
    return next(apiError.internal(error, "deleteProject"));
  }
};

/**
 * Get all User's projects
 */
export const getProjectsHandler = async (req, res, next) => {
  try {
    const validationResult = validateProjectQueryParams(req.query);
    if (validationResult.error) {
      return next(apiError.badRequest(validationResult.msg, "getProjects"));
    }

    const pageNum = parseInt(req.query.page) || 1;
    const limitNum = parseInt(req.query.limit) || 10;
    const skip = (pageNum - 1) * limitNum;

    const { status, state, category, urgency } = req.query;
    const sortField = req.query.sortField || "createdAt";
    const sortDirection = req.query.sortOrder === "asc" ? 1 : -1;

    let conditions = {};
    const userAccountType = req.user?.accountType;

    if (userAccountType === ADMIN_ACCOUNT_TYPE) {
      if (state) conditions['state'] = state;
    } else if (userAccountType === "contractor") {
      switch (state) {
        case PROJECT_STATE.IN_PROGRESS:
          conditions = {
            state: PROJECT_STATE.OPEN,
            "messages.userId": req.userId,
            hired_contractors: { $size: 0 },
          };
          break;
        case PROJECT_STATE.OPEN:
          conditions = {
            $or: [
              { is_published_for_all: true },
              { preferred_contractors: req.userId },
            ],
            state: PROJECT_STATE.OPEN,
            hired_contractors: { $size: 0 },
          };
          break;
        case PROJECT_STATE.HIRED:
          conditions = {
            hired_contractors: req.userId,
            state: PROJECT_STATE.COMPLETED,
          };
          break;
        case "Invited":
          conditions = {
            preferred_contractors: req.userId,
            state: PROJECT_STATE.OPEN,
          };
          break;
        default:
          conditions = {
            $or: [
              { is_published_for_all: true },
              { preferred_contractors: req.userId },
            ],
            state: PROJECT_STATE.OPEN,
            hired_contractors: { $size: 0 },
          };
          break;
      }
    } else {
      conditions = { ownerId: req.userId };
      if (state) conditions.state = state;
    }
    if (req.query.is_favorite !== undefined) {
      const isFavorite = req.query.is_favorite.toLowerCase() === "true";
      conditions.is_favorite = isFavorite;
    }

    if (category) conditions.category = category;
    if (urgency) conditions.urgency = urgency;

    // Always exclude draft projects
    if (!conditions.status) {
      conditions.status = { $ne: PROJECT_STATUS.DRAFT };
    } else {
      // If status is already specified, make sure we still exclude drafts
      conditions.status = {
        $eq: conditions.status,
        $ne: PROJECT_STATUS.DRAFT,
      };
    }

    const populateOptions = [
      { path: "ownerId", select: "fullName email" },
      { path: "referralId", select: "fullName email" },
      { path: "hired_contractors", select: "fullName email" },
    ];
    const [totalProjects, projects] = await Promise.all([
      countProjectsByCondition(conditions),
      getAllProjects(conditions, {
        skip,
        limit: limitNum,
        sort: { [sortField]: sortDirection },
        populate: populateOptions,
      }),
    ]);

    const totalPages = Math.ceil(totalProjects / limitNum);

    return res.status(200).json({
      isSuccess: true,
      message: MESSEGES.PROJECTS_FETCHED_SUCCESS,
      data: projects,
      pagination: {
        totalProjects,
        totalPages,
        currentPage: pageNum,
        limit: limitNum,
      },
    });
  } catch (error) {
    console.error("Error fetching projects:", error);
    return next(apiError.internal(error, "getProjects"));
  }
};

/**
 * Get a single project by ID
 */
export const getProjectHandler = async (req, res, next) => {
  try {
    const { projectId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return next(
        apiError.badRequest(MESSEGES.INVALID_PROJECT_ID, "getProject")
      );
    }

    const project = await getProjectWithPopulation({ _id: projectId }, [
      { path: "ownerId", select: "fullName " },
      { path: "referralId", select: "name slug description" },
      { path: "preferred_contractors", select: "fullName" },
      {
        path: "hired_contractors",
        select: "fullName thumbnailUrl contactDetails",
      },
      { path: "messages.userId", select: "fullName  thumbnailUrl" },
    ]);

    if (!project) {
      return next(
        apiError.badRequest(MESSEGES.PROJECT_NOT_FOUND, "getProject")
      );
    }

    const isUserAdmin = req.user.accountType === ADMIN_ACCOUNT_TYPE;
    const isUserProjectOwner = project.ownerId._id.toString() === req.userId.toString();
    const isProjectArchived = project.state === PROJECT_STATE.ARCHIVED;
    const isProjectPublishedForAll = project.is_published_for_all;
    const isUserPreferredContractor = project.preferred_contractors.some(
      (contractor) => contractor._id.toString() === req.userId.toString()
    );
    // Check if user has access to this project
    if (!isUserAdmin && !isUserProjectOwner && (isProjectArchived || (!isProjectPublishedForAll && !isUserPreferredContractor))) {
      return next(apiError.forbidden(MESSEGES.UNAUTHORIZED_PROJECT_ACCESS, "getProject"));
    }

    return res.status(200).json({
      isSuccess: true,
      message: MESSEGES.PROJECT_FETCHED_SUCCESS,
      data: project,
    });
  } catch (error) {
    console.log(error);
    return next(apiError.internal(error, "getProject"));
  }
};

/**
 * Update project status and state
 */
export const updateProjectStateHandler = async (req, res, next) => {
  try {
    const validationResult = validateUpdateProjectStatus(req.body);

    if (validationResult.error) {
      return next(
        apiError.badRequest(validationResult.msg, "updateProjectStatus")
      );
    }

    const { projectId, state } = req.body;

    const condition = {
      _id: projectId,
      state: { $in: [PROJECT_STATE.OPEN, PROJECT_STATE.ARCHIVED] },
    }
    if (req.user.accountType !== ADMIN_ACCOUNT_TYPE) {
      condition['ownerId'] = req.userId
    }

    const project = await getProjectByConditions(condition);

    if (!project) {
      return next(
        apiError.badRequest(MESSEGES.PROJECT_NOT_FOUND, "updateProjectStatus")
      );
    }

    const updatedProject = await updateProjectById(
      projectId,
      { state: state },
      next
    );

    return res.status(200).json({
      isSuccess: true,
      message: MESSEGES.PROJECT_STATUS_UPDATED_SUCCESS,
      data: updatedProject,
    });
  } catch (error) {
    console.log(error);
    return next(apiError.internal(error, "updateProjectStatus"));
  }
};

/**
 * Get all messages for a specific project
 */
export const getProjectMessagesHandler = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const validationResult = validateProjectMessagesQuery({
      projectId,
      ...req.query,
    });

    if (validationResult.error) {
      return next(
        apiError.badRequest(validationResult.msg, "getProjectMessages")
      );
    }

    // Validate project ID
    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return next(
        apiError.badRequest(MESSEGES.INVALID_PROJECT_ID, "getProjectMessages")
      );
    }

    const project = await getProjectByConditions({ _id: projectId });

    if (!project) {
      return next(
        apiError.badRequest(MESSEGES.PROJECT_NOT_FOUND, "getProjectMessages")
      );
    }

    const isUserAdmin = req.user.accountType === ADMIN_ACCOUNT_TYPE;
    const isUserProjectOwner = project.ownerId.toString() === req.userId.toString();
    const isProjectPublishedForAll = project.is_published_for_all;
    const isUserPreferredContractor = project.preferred_contractors.some(
      (id) => id.toString() === req.userId.toString()
    );
    // Check authorization
    if (!isUserAdmin && !isUserProjectOwner && !isProjectPublishedForAll && !isUserPreferredContractor) {
      return next(
        apiError.forbidden(
          MESSEGES.UNAUTHORIZED_PROJECT_ACCESS,
          "getProjectMessages"
        )
      );
    }

    const pageNum = parseInt(req.query.page) || 1;
    const limitNum = parseInt(req.query.limit) || 20;
    const sortDirection = req.query.sortOrder === "asc" ? 1 : -1;

    const { messages, totalMessages, totalPages } = await getProjectMessages(
      projectId,
      {
        page: pageNum,
        limit: limitNum,
        sort: { "messages.createdAt": sortDirection },
      },
      req
    );

    return res.status(200).json({
      isSuccess: true,
      message: "Project messages retrieved successfully",
      data: messages,
      pagination: {
        totalMessages,
        totalPages,
        currentPage: pageNum,
        limit: limitNum,
      },
    });
  } catch (error) {
    console.error("Error fetching project messages:", error);
    return next(apiError.internal(error, "getProjectMessages"));
  }
};

/**
 * Add a message to a project
 */
export const addProjectMessageHandler = async (req, res, next) => {
  try {
    const validationResult = validateProjectMessage(req.body);

    if (validationResult.error) {
      return next(
        apiError.badRequest(validationResult.msg, "addProjectMessage")
      );
    }
    const { projectId } = req.params;
    const { type, visibility, content, file_ids } = req.body;

    const project = await getProjectByConditions({ _id: projectId });

    if (!project) {
      return next(
        apiError.badRequest(MESSEGES.PROJECT_NOT_FOUND, "addProjectMessage")
      );
    }

    const isUserAdmin = req.user.accountType === ADMIN_ACCOUNT_TYPE;
    const isUserProjectOwner = project.ownerId.toString() === req.userId.toString();
    const isProjectPublishedForAll = project.is_published_for_all;
    const isUserPreferredContractor = project.preferred_contractors.some(
      (id) => id.toString() === req.userId.toString()
    );
    if (!isUserAdmin && !isUserProjectOwner && !isProjectPublishedForAll && !isUserPreferredContractor) {
      return next(
        apiError.forbidden(
          MESSEGES.UNAUTHORIZED_PROJECT_ACCESS,
          "addProjectMessage"
        )
      );
    }

    // Create message data
    const messageData = {
      type,
      visibility,
      content,
      file_ids: file_ids || [],
      userId: req.userId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const updatedProject = await addMessageToProject(
      projectId,
      messageData,
      next
    );

    emitProjectMessage(projectId, {
      ...messageData,
      projectId,
      userName: req.user?.fullName || "User",
    });

    const projectWithMessages = await getProjectWithPopulation(
      { _id: projectId },
      [
        {
          path: "messages.userId",
          select: "fullName email accountType thumbnailUrl",
        },
      ]
    );

    const uniqueUserIds = project.hired_contractors?.length
      ? [project.hired_contractors[0]] // Only use first hired contractor
      : [
        ...new Set(
          projectWithMessages.messages
            .map((message) => message.userId?._id?.toString())
            .filter((id) => id && id !== req.userId.toString())
        ),
      ];

    // Send emails asynchronously
    const sendEmails = async () => {
      try {
        // Send email to project owner if message is from hired contractor or if no hired contractors
        if (
          project.ownerId.toString() !== req.userId.toString() &&
          (project.hired_contractors?.length === 0 ||
            project.hired_contractors[0].toString() === req.userId.toString())
        ) {
          const contractor = await getUserByConditions(
            { _id: project.ownerId },
            "fullName email"
          );
          sendVerificationEmail(
            { email: contractor.email, fullName: contractor.fullName },
            {
              contractorFirstName: req.user?.firstName,
              clientFullName: req.user?.fullName || "User",
              projectName: project?.title,
              userImage: req.user?.thumbnailUrl || "",
              projectId: project?._id,
              clientMessage: content,
            },
            "newComment",
            next
          ).catch((err) =>
            console.error("Failed to send email to project owner:", err)
          );
        }

        if (uniqueUserIds.length > 0) {
          const contractors = await getAllUserByConditions(
            {
              _id: { $in: uniqueUserIds },
              accountType: "contractor",
            },
            "fullName email thumbnailUrl"
          );

          Promise.all(
            contractors.map((contractor) =>
              sendVerificationEmail(
                { email: contractor.email, fullName: contractor.fullName },
                {
                  userName: req.user?.fullName || "User",
                  userImage: req.user?.thumbnailUrl || "",
                  messageContent: content,
                  projectId: projectId,
                },
                "contractorsMessage",
                next
              ).catch((err) =>
                console.error(
                  `Failed to send email to contractor ${contractor._id}:`,
                  err
                )
              )
            )
          ).catch((err) => console.error("Error in batch email sending:", err));
        }
      } catch (error) {
        console.error("Error in email sending process:", error);
      }
    };

    sendEmails();

    // Create notifications
    if (project.ownerId.toString() !== req.userId.toString()) {
      await createNotification(
        {
          type: "NEW_MESSAGE",
          projectId: projectId,
          message: `New message on project "${project.title}"`,
          actionLink: `/projects/${projectId}`,
          userId: project.ownerId,
        },
        next
      ).catch((error) =>
        console.error("Failed to create notification for project owner:", error)
      );
    }

    for (const userId of uniqueUserIds) {
      if (
        userId !== req.userId.toString() &&
        userId !== project.ownerId.toString()
      ) {
        await createNotification(
          {
            type: "NEW_MESSAGE",
            projectId: projectId,
            message: `New message on project "${project.title}"`,
            actionLink: `/projects/${projectId}`,
            userId,
          },
          next
        ).catch((error) =>
          console.error(
            `Failed to create notification for user ${userId}:`,
            error
          )
        );
      }
    }

    return res.status(200).json({
      isSuccess: true,
      message: MESSEGES.PROJECT_MESSAGE_ADDED,
      data: messageData,
    });
  } catch (error) {
    console.log(error);
    return next(apiError.internal(error, "addProjectMessage"));
  }
};

/**
 * Get project statistics for the user
 */
export const getProjectStatisticsHandler = async (req, res, next) => {
  try {
    const statistics = await getProjectStatistics(req.userId, req.user);

    const formattedStatistics = {
      total: statistics.total || 0,
      favorites: statistics.favorites || 0,
      Completed: statistics.Completed || 0,
      Open: statistics.Open || 0,
      "In Progress": statistics["In Progress"] || 0,
      Pending: statistics.Pending || 0,
      Canceled: statistics.Canceled || 0,
      Hired: statistics.Hired || 0,
      Archived: statistics.Archived || 0,
    };

    if (req.user?.accountType === "contractor" && statistics.Invited) {
      formattedStatistics.Invited = statistics.Invited;
    }

    return res.status(200).json({
      isSuccess: true,
      message: "Project statistics retrieved successfully",
      data: formattedStatistics,
    });
  } catch (error) {
    console.error("Error fetching project statistics:", error);
    return next(apiError.internal(error, "getProjectStatistics"));
  }
};

/**
 * Hire a contractor for a project
 */
export const hireContractorHandler = async (req, res, next) => {
  try {
    const validationResult = validateHireContractor(req.body);

    if (validationResult.error) {
      return next(apiError.badRequest(validationResult.msg, "hireContractor"));
    }

    const { projectId, contractorId, rate, startDate, contractTerms } =
      req.body;
    const additionalData = { rate, startDate, contractTerms };

    const updatedProject = await hireContractor(
      projectId,
      contractorId,
      req.userId,
      additionalData,
      next
    );

    return res.status(200).json({
      isSuccess: true,
      message: "Contractor hired successfully",
      data: updatedProject,
    });
  } catch (error) {
    console.log(error);
    return next(apiError.internal(error, "hireContractor"));
  }
};

/**
 * Get all files for a specific project
 */
export const getProjectFilesHandler = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const validationResult = validateProjectFilesQuery({
      projectId,
      ...req.query,
    });

    if (validationResult.error) {
      return next(apiError.badRequest(validationResult.msg, "getProjectFiles"));
    }

    // Validate project ID
    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return next(
        apiError.badRequest(MESSEGES.INVALID_PROJECT_ID, "getProjectFiles")
      );
    }

    const project = await getProjectByConditions({ _id: projectId });

    if (!project) {
      return next(
        apiError.badRequest(MESSEGES.PROJECT_NOT_FOUND, "getProjectFiles")
      );
    }

    const isUserAdmin = req.user.accountType === ADMIN_ACCOUNT_TYPE;
    const isUserProjectOwner = project.ownerId.toString() === req.userId.toString();
    const isProjectPublishedForAll = project.is_published_for_all;
    const isUserPreferredContractor = project.preferred_contractors.some(
      (id) => id.toString() === req.userId.toString()
    );
    // Check authorization
    if (!isUserAdmin && !isUserProjectOwner && !isProjectPublishedForAll && !isUserPreferredContractor) {
      return next(
        apiError.forbidden(
          MESSEGES.UNAUTHORIZED_PROJECT_ACCESS,
          "getProjectFiles"
        )
      );
    }

    const pageNum = parseInt(req.query.page) || 1;
    const limitNum = parseInt(req.query.limit) || 20;
    const sortDirection = req.query.sortOrder === "asc" ? 1 : -1;

    const { files, totalFiles, totalPages } = await getProjectFiles(projectId, {
      page: pageNum,
      limit: limitNum,
      sort: { createdAt: sortDirection },
    });

    return res.status(200).json({
      isSuccess: true,
      message: "Project files retrieved successfully",
      data: files,
      pagination: {
        totalFiles,
        totalPages,
        currentPage: pageNum,
        limit: limitNum,
      },
    });
  } catch (error) {
    console.error("Error fetching project files:", error);
    return next(apiError.internal(error, "getProjectFiles"));
  }
};

/**
 * Edit a message to a project
 */
export const editProjectMessageHandler = async (req, res, next) => {
  try {
    const validationResult = validateProjectMessageEdit(req.body);

    if (validationResult.error) {
      return next(
        apiError.badRequest(validationResult.msg, "addProjectMessage")
      );
    }
    const { projectId, messageId } = req.params;
    const { content } = req.body;

    const project = await getProjectByConditions({ _id: projectId });

    if (!project) {
      return next(
        apiError.badRequest(MESSEGES.PROJECT_NOT_FOUND, "addProjectMessage")
      );
    }

    const isUserAdmin = req.user.accountType === ADMIN_ACCOUNT_TYPE;
    const isUserProjectOwner = project.ownerId.toString() === req.userId.toString();
    const isProjectPublishedForAll = project.is_published_for_all;
    const isUserPreferredContractor = project.preferred_contractors.some(
      (id) => id.toString() === req.userId.toString()
    );
    if (!isUserAdmin && !isUserProjectOwner && !isProjectPublishedForAll && !isUserPreferredContractor) {
      return next(
        apiError.forbidden(
          MESSEGES.UNAUTHORIZED_PROJECT_ACCESS,
          "addProjectMessage"
        )
      );
    }

    // Create message data
    const messageData = {
      content,
    };

    await updateMessageInProject(projectId, messageData, messageId, next);

    emitProjectEditedMessage(projectId, {
      ...messageData,
      projectId,
      messageId,
      userName: req.user?.fullName || "User",
    });

    // Create notifications
    await createNotification(
      {
        type: "EDIT_MESSAGE",
        projectId: projectId,
        message: `Edited message on project "${project.title}"`,
        actionLink: `/projects/${projectId}`,
        userId: req.userId,
      },
      next
    ).catch((error) =>
      console.error("Failed to edit notification for project owner:", error)
    );

    return res.status(200).json({
      isSuccess: true,
      message: MESSEGES.PROJECT_MESSAGE_EDITED,
      data: messageData,
    });
  } catch (error) {
    console.log(error);
    return next(apiError.internal(error, "addProjectMessage"));
  }
};

export const deleteFileByProjectHandler = async (req, res, next) => {
  try {
    const validationResult = validateProjectFileDelete(req.params);

    if (validationResult.error) {
      return next(
        apiError.badRequest(validationResult.msg, "addProjectMessage")
      );
    }
    const { projectId, fileId } = req.params;

    const project = await getProjectByConditions({ _id: projectId });

    if (!project) {
      return next(
        apiError.badRequest(MESSEGES.PROJECT_NOT_FOUND, "addProjectMessage")
      );
    }


    await deleteProjectFileById(projectId, {fileId}, next)


    return res.status(200).json({
      isSuccess: true,
      message: MESSEGES.PROJECT_FILE_DELETED_SUCCESSFULLY,
   
    });
  } catch (error) {
    console.log(error);
    return next(apiError.internal(error, "addProjectMessage"));
  }
};




export default {
  createProject: createProjectHandler,
  updateProject: updateProjectHandler,
  deleteProject: deleteProjectHandler,
  getProjects: getProjectsHandler,
  getProject: getProjectHandler,
  updateProjectState: updateProjectStateHandler,
  addProjectMessage: addProjectMessageHandler,
  getProjectStatistics: getProjectStatisticsHandler,
  getProjectMessages: getProjectMessagesHandler,
  hireContractor: hireContractorHandler,
  getProjectFiles: getProjectFilesHandler,
  editProjectMessage: editProjectMessageHandler,
  deleteFileByProject:deleteFileByProjectHandler,
};
