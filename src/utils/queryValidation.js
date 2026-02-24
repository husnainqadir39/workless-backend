import { PROJECT_STATUS, PROJECT_STATE, PROJECT_TYPES, PROJECT_URGENCIES } from '../constants/defaultConstants.js';

/**
 * Validates query parameters for project listing
 * @param {Object} queryParams - Query parameters from request
 * @returns {Object} - Validation result with error flag and message
 */
export const validateProjectQueryParams = (queryParams) => {
    const result = {
        error: false,
        msg: ''
    };

    // Validate page number
    if (queryParams.page && (isNaN(parseInt(queryParams.page)) || parseInt(queryParams.page) < 1)) {
        result.error = true;
        result.msg = 'Page number must be a positive integer';
        return result;
    }

    // Validate limit
    if (queryParams.limit && (isNaN(parseInt(queryParams.limit)) || parseInt(queryParams.limit) < 1)) {
        result.error = true;
        result.msg = 'Limit must be a positive integer';
        return result;
    }

    // Validate status
    if (queryParams.status && !Object.values(PROJECT_STATUS).includes(queryParams.status)) {
        result.error = true;
        result.msg = `Status must be one of: ${Object.values(PROJECT_STATUS).join(', ')}`;
        return result;
    }

    // Validate state
    if (queryParams.state && !Object.values(PROJECT_STATE).includes(queryParams.state)) {
        result.error = true;
        result.msg = `State must be one of: ${Object.values(PROJECT_STATE).join(', ')}`;
        return result;
    }

    // Validate urgency
    if (queryParams.urgency && !Object.values(PROJECT_URGENCIES).includes(queryParams.urgency)) {
        result.error = true;
        result.msg = `Urgency must be one of: ${Object.values(PROJECT_URGENCIES).join(', ')}`;
        return result;
    }

    // Validate sort field
    const validSortFields = ['createdAt', 'updatedAt', 'title', 'status', 'state', 'urgency', 'publishedAt'];
    if (queryParams.sortField && !validSortFields.includes(queryParams.sortField)) {
        result.error = true;
        result.msg = `Sort field must be one of: ${validSortFields.join(', ')}`;
        return result;
    }

    // Validate sort order
    if (queryParams.sortOrder && !['asc', 'desc'].includes(queryParams.sortOrder.toLowerCase())) {
        result.error = true;
        result.msg = 'Sort order must be either "asc" or "desc"';
        return result;
    }

    return result;
};
