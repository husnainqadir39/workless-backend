import Joi from 'joi'
import { MESSEGES, PROJECT_STATE, PROJECT_STATUS, PROJECT_TYPES } from '../../constants/index.js'
import mongoose from 'mongoose'
import { PROJECT_URGENCIES } from '../../constants/defaultConstants.js';

const isValidObjectId = (value, helpers) => {
    if (!mongoose.Types.ObjectId.isValid(value)) {
        return helpers.error('any.invalid');
    }
    return value;
};

export const validateCreateProject = (data) => {
    const Schema = Joi.object({
        title: Joi.string().required().messages({
            'string.empty': MESSEGES.PROJECT_TITLE_REQUIRED,
        }),
        shortDescription: Joi.string().required().messages({
            'string.empty': MESSEGES.PROJECT_SHORT_DESCRIPTION_REQUIRED,
        }),
        description: Joi.string().required().messages({
            'string.empty': MESSEGES.PROJECT_DESCRIPTION_REQUIRED,
        }),
        urgency: Joi.string().required().valid(...Object.values(PROJECT_URGENCIES)).messages({
            'string.empty': MESSEGES.PROJECT_URGENCY_REQUIRED,
            'any.only': MESSEGES.PROJECT_URGENCY_INVALID,
        }),

        project_type: Joi.string().valid(...Object.values(PROJECT_TYPES)).required().messages({
            'any.only': MESSEGES.PROJECT_TYPE_INVALID,
        }),
        // status: Joi.string().valid(...Object.values(PROJECT_STATUS)).required().messages({
        //     'any.only': MESSEGES.PROJECT_STATUS_INVALID,
        // }),
        // state: Joi.string().valid(...Object.values(PROJECT_STATE)).required().messages({
        //     'any.only': MESSEGES.PROJECT_STATE_INVALID,
        // }),
        is_favorite: Joi.boolean().default(false),
        is_published_for_all: Joi.boolean().default(false),
        preferred_contractors: Joi.array().items(Joi.string().custom(isValidObjectId)).default([]),
        category: Joi.string().optional().messages({
            'string.empty': MESSEGES.PROJECT_CATEGORY_REQUIRED,
        }),
        tags: Joi.array().items(
            Joi.object({
                id: Joi.number().required(),
                name: Joi.string().required(),
            })
        ).default([]),
        file_ids: Joi.array().items(Joi.string().custom(isValidObjectId)).default([]),
        referralId: Joi.string().optional().allow(""),
    });

    const result = Schema.validate(data);
    return {
        error: result?.error,
        msg: result?.error?.details[0]?.message,
    };
};

export const validateUpdateProject = (data) => {
    const Schema = Joi.object({
        projectId: Joi.string().required().custom(isValidObjectId).messages({
            'string.empty': MESSEGES.PROJECT_ID_REQUIRED,
            'any.invalid': MESSEGES.INVALID_PROJECT_ID
        }),
        title: Joi.string(),
        shortDescription: Joi.string(),
        description: Joi.string(),
        urgency: Joi.string().valid(...Object.values(PROJECT_URGENCIES)).messages({
            'string.empty': MESSEGES.PROJECT_URGENCY_REQUIRED,
            'any.only': MESSEGES.PROJECT_URGENCY_INVALID,
        }),
        project_type: Joi.string().valid(...Object.values(PROJECT_TYPES)).messages({
            'any.only': MESSEGES.PROJECT_TYPE_INVALID,
        }),
        is_favorite: Joi.boolean(),
        is_published_for_all: Joi.boolean(),
        preferred_contractors: Joi.array().items(Joi.string().custom(isValidObjectId)),
        category: Joi.string(),
        tags: Joi.array().items(
            Joi.object({
                id: Joi.number().required(),
                name: Joi.string().required(),
            })
        ),
        file_ids: Joi.array().items(Joi.string().custom(isValidObjectId)),
        status: Joi.string().valid(...Object.values(PROJECT_STATUS)).messages({
            'any.only': MESSEGES.PROJECT_STATUS_INVALID,
        }),
        state: Joi.string().valid(...Object.values(PROJECT_STATE)).messages({
            'any.only': MESSEGES.PROJECT_STATE_INVALID,
        }),
    }).min(2);
    const result = Schema.validate(data);
    return {
        error: result?.error,
        msg: result?.error?.details[0]?.message,
    };
};

export const validateProjectId = (data) => {
    const Schema = Joi.object({
        projectId: Joi.string().required().custom(isValidObjectId).messages({
            'string.empty': MESSEGES.PROJECT_ID_REQUIRED,
            'any.invalid': MESSEGES.INVALID_PROJECT_ID
        }),
    });

    const result = Schema.validate(data);
    return {
        error: result?.error,
        msg: result?.error?.details[0]?.message,
    };
};

export const validateUpdateProjectStatus = (data) => {
    const Schema = Joi.object({
        projectId: Joi.string().required().custom(isValidObjectId).messages({
            'string.empty': MESSEGES.PROJECT_ID_REQUIRED,
            'any.invalid': MESSEGES.INVALID_PROJECT_ID
        }),
        state: Joi.string().valid(...Object.values(PROJECT_STATE)).required().messages({
            'any.only': MESSEGES.PROJECT_STATE_INVALID,
        }),
    });

    const result = Schema.validate(data);
    return {
        error: result?.error,
        msg: result?.error?.details[0]?.message,
    };
};

export const validateProjectMessage = (data) => {
    const Schema = Joi.object({

        type: Joi.string().required(),
        visibility: Joi.string().required(),
        content: Joi.string().required().messages({
            'string.empty': MESSEGES.PROJECT_MESSAGE_INVALID,
        }),
        file_ids: Joi.array().items(Joi.string().custom(isValidObjectId)).default([])
    });

    const result = Schema.validate(data);
    return {
        error: result?.error,
        msg: result?.error?.details[0]?.message,
    };
};

export const validateProjectMessageEdit = (data) => {
    const Schema = Joi.object({
        content: Joi.string().required().messages({
            'string.empty': MESSEGES.PROJECT_MESSAGE_INVALID,
        }),
    });

    const result = Schema.validate(data);
    return {
        error: result?.error,
        msg: result?.error?.details[0]?.message,
    };
};

export const validateProjectFileDelete = (data) => {
    const Schema = Joi.object({
        projectId: Joi.string().required().messages({
            'string.empty': MESSEGES.PROJECT_MESSAGE_INVALID,
        }),
        fileId: Joi.string().required().messages({
            'string.empty': MESSEGES.PROJECT_MESSAGE_INVALID,
        }),
        
    });

    const result = Schema.validate(data);
    return {
        error: result?.error,
        msg: result?.error?.details[0]?.message,
    };
};

export const validateProjectMessagesQuery = (data) => {
    const Schema = Joi.object({
        projectId: Joi.string().required().custom(isValidObjectId).messages({
            'string.empty': MESSEGES.PROJECT_ID_REQUIRED,
            'any.invalid': MESSEGES.INVALID_PROJECT_ID
        }),
        page: Joi.number().integer().min(1).default(1),
        limit: Joi.number().integer().min(1).max(100).default(20),
        sortOrder: Joi.string().valid('asc', 'desc').default('desc')
    });

    const result = Schema.validate(data);
    return {
        error: result?.error,
        msg: result?.error?.details[0]?.message,
    };
};

export const validateProjectFilesQuery = (data) => {
    const Schema = Joi.object({
        projectId: Joi.string().required().custom(isValidObjectId).messages({
            'string.empty': MESSEGES.PROJECT_ID_REQUIRED,
            'any.invalid': MESSEGES.INVALID_PROJECT_ID
        }),
        page: Joi.number().integer().min(1).default(1),
        limit: Joi.number().integer().min(1).max(100).default(20),
        sortOrder: Joi.string().valid('asc', 'desc').default('desc')
    });

    const result = Schema.validate(data);
    return {
        error: result?.error,
        msg: result?.error?.details[0]?.message,
    };
};

export const validateHireContractor = (data) => {
    const Schema = Joi.object({
        projectId: Joi.string().required().custom(isValidObjectId).messages({
            'string.empty': MESSEGES.PROJECT_ID_REQUIRED,
            'any.invalid': MESSEGES.INVALID_PROJECT_ID
        }),
        contractorId: Joi.string().required().custom(isValidObjectId).messages({
            'string.empty': 'Contractor ID is required',
            'any.invalid': 'Invalid contractor ID format'
        }),
        rate: Joi.number().min(0).optional(),
        startDate: Joi.date().iso().optional(),
        contractTerms: Joi.string().optional()
    });

    const result = Schema.validate(data);
    return {
        error: result?.error,
        msg: result?.error?.details[0]?.message,
    };
};
