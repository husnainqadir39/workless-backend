import Joi from "joi";
import { MESSEGES } from "../../constants/index.js";

export const validateSignUpInputs = (data) => {
  const Schema = Joi.object({
    firstName: Joi.string().required().trim().min(1).messages({
      "string.empty": "First name is required",
      "any.required": "First name is required",
    }),
    lastName: Joi.string().required().trim().min(1).messages({
      "string.empty": "Last name is required",
      "any.required": "Last name is required",
    }),
    email: Joi.string().email().required().messages({
      "string.email": MESSEGES.EMAIL_INVALID,
      "any.required": "Email is required",
    }),
    password: Joi.string().min(8).max(30).required().messages({
      "string.min": "Password must be at least 8 characters",
      "any.required": "Password is required",
    }),
    confirmPassword: Joi.string()
      .valid(Joi.ref("password"))
      .required()
      .messages({
        "any.only": MESSEGES.PASSWORD_MISMATCH,
        "any.required": "Confirm password is required",
      }),
    accountType: Joi.string().valid("client", "contractor").default("client"),
    timezone: Joi.string().default("UTC"),
  });

  const result = Schema.validate(data);
  return {
    error: result?.error,
    msg: result?.error?.details[0]?.message,
  };
};

export const validateSignUpByMagicLinkInputs = (data) => {
  const Schema = Joi.object({
    firstName: Joi.string().required().trim().min(1).messages({
      "string.empty": "First name is required",
      "any.required": "First name is required",
    }),
    lastName: Joi.string().required().trim().min(1).messages({
      "string.empty": "Last name is required",
      "any.required": "Last name is required",
    }),
    email: Joi.string().email().required().messages({
      "string.email": MESSEGES.EMAIL_INVALID,
      "any.required": "Email is required",
    }),
  });

  const result = Schema.validate(data);
  return {
    error: result?.error,
    msg: result?.error?.details[0]?.message,
  };
};

export const validateMagicTokenInputs = (data) => {
  const Schema = Joi.object({
    token: Joi.string().required().trim().min(1).messages({
      "string.empty": "token is required",
      "any.required": "token is required",
    }),
  });

  const result = Schema.validate(data);
  return {
    error: result?.error,
    msg: result?.error?.details[0]?.message,
  };
};

export const validateSignInInputs = (data) => {
  const Schema = Joi.object({
    username: Joi.string().required(),
    password: Joi.string().min(8).max(30).required(),
  });

  const result = Schema.validate(data);
  return {
    error: result?.error,
    msg: result?.error?.details[0]?.message,
  };
};
export const validateForgotPassword = (data) => {
  const Schema = Joi.object({
    username: Joi.string().required(),
  });

  const result = Schema.validate(data);
  return {
    error: result?.error,
    msg: result?.error?.details[0]?.message,
  };
};

export const validateResetPassword = (data) => {
  const Schema = Joi.object({
    token: Joi.string().required(),
    password: Joi.string().min(8).max(30).required(),
    confirmPassword: Joi.string()
      .min(8)
      .max(30)
      .required()
      .valid(Joi.ref("password"))
      .messages({ "any.only": MESSEGES.PASSWORD_MISMATCH }),
  });

  const result = Schema.validate(data);
  return {
    error: result?.error,
    msg: result?.error?.details[0]?.message,
  };
};

export const validateUpdatePassword = (data) => {
  const Schema = Joi.object({
    newPassword: Joi.string()
      .length(5)
      .pattern(/^[0-9]{5,}$/)
      .required()
      .messages({ "string.pattern.base": MESSEGES.PASSWORD_INVALID }),

    confirmPassword: Joi.string()
      .length(5)
      .pattern(/^[0-9]{5,}$/)
      .valid(Joi.ref("newPassword"))
      .required()
      .messages({ "any.only": MESSEGES.PASSWORD_MISMATCH }),
  });

  const result = Schema.validate(data);
  return {
    error: result?.error,
    msg: result?.error?.details[0]?.message,
  };
};

const MESSAGES = {
  PASSWORD_MISMATCH: "New password cannot be the same as the old password.",
};

export const validateChangePassword = (data) => {
  const Schema = Joi.object({
    newPassword: Joi.string().min(8).max(30).required(),
    confirmPassword: Joi.string()
      .min(8)
      .max(30)
      .required()
      .valid(Joi.ref("newPassword"))
      .messages({ "any.only": MESSEGES.PASSWORD_MISMATCH }),
  });

  const result = Schema.validate(data);
  return {
    error: result?.error,
    msg: result?.error?.details[0]?.message,
  };
};

export const validateResetToken = (data) => {
  const Schema = Joi.object({
    refreshToken: Joi.string().required(),
  });

  const result = Schema.validate(data);
  return {
    error: result?.error,
    msg: result?.error?.details[0]?.message,
  };
};
export const validateCheckoutSession = (data) => {
  const Schema = Joi.object({
    lookupKey: Joi.string().required(),
  });
  const result = Schema.validate(data);
  return {
    error: result?.error,
    msg: result?.error?.details[0]?.message,
  };
};

export const validatePortalSession = (data) => {
  const Schema = Joi.object({
    customerId: Joi.string().required(),
  });
  const result = Schema.validate(data);
  return {
    error: result?.error,
    msg: result?.error?.details[0]?.message,
  };
};

export const validateResendEmailVerify = (data) => {
  const Schema = Joi.object({
    customerId: Joi.string().required(),
  });
  const result = Schema.validate(data);
  return {
    error: result?.error,
    msg: result?.error?.details[0]?.message,
  };
};

export const validateCreateOrder = (data) => {
  const Schema = Joi.object({
    sessionId: Joi.string().required(),
  });
  const result = Schema.validate(data);
  return {
    error: result?.error,
    msg: result?.error?.details[0]?.message,
  };
};

export const validateTeamSignUp = (data) => {
  const Schema = Joi.object({
    fullName: Joi.string().optional().messages({
      "string.empty": MESSEGES.FUll_NAME_INVALID,
    }),
    email: Joi.string().email().optional(),
    role: Joi.string().optional(),
  });

  const result = Schema.validate(data);
  return {
    error: result?.error,
    msg: result?.error?.details[0]?.message,
  };
};

export const validateDeleteUserRole = (data) => {
  const Schema = Joi.object({
    role: Joi.string().required(),
  });

  const result = Schema.validate(data);
  return {
    error: result?.error,
    msg: result?.error?.details[0]?.message,
  };
};
export const validateCompanyUserStatus = (data) => {
  const Schema = Joi.object({
    email: Joi.string().email().required(),
    status: Joi.boolean().required(),
  });

  const result = Schema.validate(data);
  return {
    error: result?.error,
    msg: result?.error?.details[0]?.message,
  };
};

export const validateUpdateUserRole = (data) => {
  const Schema = Joi.object({
    fullName: Joi.string().optional().messages({
      "string.empty": MESSEGES.FUll_NAME_INVALID,
    }),
    email: Joi.string().email().required(),
    role: Joi.string().optional(),
  });

  const result = Schema.validate(data);
  return {
    error: result?.error,
    msg: result?.error?.details[0]?.message,
  };
};
export const validateDeleteCompanyUser = (data) => {
  const Schema = Joi.object({
    userId: Joi.string().required(),
  });

  const result = Schema.validate(data);
  return {
    error: result?.error,
    msg: result?.error?.details[0]?.message,
  };
};

export const validateEmailVerificationResend = (data) => {
  const Schema = Joi.object({
    email: Joi.string().required(),
  });

  const result = Schema.validate(data);
  return {
    error: result?.error,
    msg: result?.error?.details[0]?.message,
  };
};

export const validateEmailResend = (data) => {
  const Schema = Joi.object({
    email: Joi.string().required(),
  });

  const result = Schema.validate(data);
  return {
    error: result?.error,
    msg: result?.error?.details[0]?.message,
  };
};

/**
 * Validates profile update data
 */
export const validateUpdateProfile = (data) => {
  const Schema = Joi.object({
    // Personal info
    firstName: Joi.string().trim().min(1),
    lastName: Joi.string().trim().min(1),
    timezone: Joi.string(),
    status: Joi.string().valid("available", "unavailable"),

    // Profile details
    shortBio: Joi.string().allow("").max(200),
    longBio: Joi.string()
      .allow("")
      .custom((value, helpers) => {
        const plainText = value.replace(/<[^>]*>/g, "");
        if (plainText.length > 2000) {
          return helpers.error("string.max", { limit: 2000 });
        }
        return value;
      })
      .messages({
        "string.max": "Long bio must be at most 2000 characters",
      }),
    contactDetails: Joi.string().allow("").max(2000),
    socialLinks: Joi.string().allow("").max(500),
    thumbnailUrl: Joi.string().allow(""),

    // Settings
    show_on_website: Joi.boolean(),

    skills: Joi.array().items(Joi.string()).max(8).messages({
      "array.max": "You can select a maximum of 8 skills",
    }),
    languages: Joi.array().items(
      Joi.object({
        id: Joi.string().required(),
        name: Joi.string().required(),
      })
    ),

    // Location
    location: Joi.object({
      city: Joi.string().required(),
      state: Joi.string().allow(null, ""),
      country: Joi.string().required(),
      id: Joi.string().required(),
      display_name: Joi.string().required(),
    }),
  }).min(1); // At least one field must be provided

  const result = Schema.validate(data);
  return {
    error: result?.error,
    msg: result?.error?.details[0]?.message,
  };
};

/**
 * Validates query parameters for fetching contractors
 */
export const validateGetAllContractors = (query) => {
  const Schema = Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(25),
    status: Joi.string()
      .valid("available", "unavailable", "all")
      .default("available"),
    skills: Joi.string().allow(""),
    search: Joi.string().trim().allow(""),
    sort: Joi.string()
      .valid("fullName", "createdAt", "-fullName", "-createdAt")
      .default("fullName"),
    forSelect: Joi.boolean().default(false),
  });

  const result = Schema.validate(query);
  return {
    error: result?.error,
    msg: result?.error?.details[0]?.message,
    value: result.value,
  };
};
