
import { get } from "mongoose";
import {
  apiError,
  sendVerificationEmail,
} from "../../utils/index.js";

import { getUserByConditions } from "../users/services.js";
import { sendEmailToAllAvailableContractors } from "../../utils/func.js";
import { getProjectByConditions } from "../projects/services.js";

export const emailTest = async (req, res, next) => {
  try {
    // Require either userId or email in query params
    const { userId, email } = req.query;
    if (!userId && !email) {
      return res.status(400).json({
        isSuccess: false,
        message: 'You must provide either userId or email as a query parameter.'
      });
    }

    // Find user by userId or email
    let user;
    if (userId) {
      user = await getUserByConditions({ _id: userId });
    } else if (email) {
      user = await getUserByConditions({ email });
    }

    if (!user) {
      return res.status(404).json({
        isSuccess: false,
        message: 'User not found.'
      });
    }

    const sender = {
      email: user.email,
      fullName: user.fullName || 'Test User',
    };

    // Send test email using the 'testEmail' template
    await sendVerificationEmail(sender, 'This is a test email.', 'testEmail', next);

    return res.status(200).json({
      isSuccess: true,
      message: 'Test email sent (if email is configured properly).',
    });
  } catch (error) {
    console.log(error);
    return next(apiError.internal(error, 'emailTest'));
  }
};

export const sendProjectEmails = async (req, res, next) => {
  try {
    // Require either userId or email in query params
    const { projectId } = req.body;

    if (!projectId) {
      return res.status(400).json({
        isSuccess: false,
        message: 'You must provide projectId as a query parameter.'
      });
    }

    const project = await getProjectByConditions({ _id: projectId });
    if (!project) {
      return res.status(404).json({
        isSuccess: false,
        message: 'Project not found.'
      });
    }

    await sendEmailToAllAvailableContractors(project);

    return res.status(200).json({
      isSuccess: true,
      message: 'Project emails sent .',
    });

  } catch (error) {
    console.log(error);
    return next(apiError.internal(error, 'emailTest'));
  }
};
