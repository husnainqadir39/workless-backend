import mongoose from 'mongoose';
import { MESSEGES } from '../../constants/index.js';

/**
 * Validates notification pagination query parameters
 * @param {Object} query - The query parameters
 * @returns {Object} Validation result
 */
export const validateNotificationQuery = (query) => {
    const { page, limit, sortField, sortOrder } = query;

    if (page && (isNaN(page) || parseInt(page) < 1)) {
        return {
            error: true,
            msg: 'Page must be a positive number'
        };
    }

    if (limit && (isNaN(limit) || parseInt(limit) < 1)) {
        return {
            error: true,
            msg: 'Limit must be a positive number'
        };
    }

    if (sortOrder && !['asc', 'desc'].includes(sortOrder.toLowerCase())) {
        return {
            error: true,
            msg: 'Sort order must be either "asc" or "desc"'
        };
    }

    if (sortField && !['createdAt', 'type', 'read'].includes(sortField)) {
        return {
            error: true,
            msg: 'Invalid sort field. Allowed fields: createdAt, type, read'
        };
    }

    return { error: false };
};

/**
 * Validates notification ID and read status
 * @param {Object} body - Request body
 * @returns {Object} Validation result
 */
export const validateUpdateNotification = (body) => {
    const { notificationId, read } = body;

    if (!notificationId) {
        return {
            error: true,
            msg: 'Notification ID is required'
        };
    }

    if (!mongoose.Types.ObjectId.isValid(notificationId)) {
        return {
            error: true,
            msg: 'Invalid notification ID format'
        };
    }

    if (read === undefined || read === null) {
        return {
            error: true,
            msg: 'Read status is required'
        };
    }

    if (typeof read !== 'boolean') {
        return {
            error: true,
            msg: 'Read status must be a boolean'
        };
    }

    return { error: false };
};
