import mongoose from 'mongoose';
import { ActivityNotifcationsModel } from './model.js';
import { apiError } from '../../utils/index.js';

/**
 * Create a new notification
 * @param {Object} notificationData - The notification data
 * @param {Object} next - Express next middleware function
 * @returns {Promise<Object>} Created notification document
 */
export const createNotification = async (notificationData, next) => {
    try {
        const notification = await ActivityNotifcationsModel.create(notificationData);
        return notification;
    } catch (error) {
        console.error('Error creating notification:', error);
        if (next) {
            throw next(apiError.internal(error, 'createNotification'));
        }
        throw error;
    }
};

/**
 * Get all notifications for a user with pagination
 * @param {string} userId - The user ID
 * @param {Object} options - Pagination and sorting options
 * @returns {Promise<{notifications: Array, totalCount: number, totalPages: number}>}
 */
export const getUserNotifications = async (userId, options = {}) => {
    try {
        const { page = 1, limit = 10, sortField = 'createdAt', sortOrder = 'desc' } = options;
        const skip = (page - 1) * limit;
        const sortDirection = sortOrder === 'asc' ? 1 : -1;

        const [notifications, totalCount] = await Promise.all([
            ActivityNotifcationsModel.find({ userId })
                .sort({ [sortField]: sortDirection })
                .skip(skip)
                .limit(limit)
                .populate('projectId', 'title description')
                .lean(),
            ActivityNotifcationsModel.countDocuments({ userId })
        ]);

        const totalPages = Math.ceil(totalCount / limit);

        return { notifications, totalCount, totalPages };
    } catch (error) {
        console.error('Error getting user notifications:', error);
        throw error;
    }
};

/**
 * Update notification read status
 * @param {string} notificationId - The notification ID
 * @param {boolean} read - Read status to set
 * @param {string} userId - The user ID (for authorization)
 * @param {Object} next - Express next middleware function
 * @returns {Promise<Object>} Updated notification
 */
export const updateNotificationReadStatus = async (notificationId, read, userId, next) => {
    try {
        // Make sure the notification belongs to the user
        const notification = await ActivityNotifcationsModel.findOne({
            _id: notificationId,
            userId
        });

        if (!notification) {
            if (next) {
                throw next(apiError.badRequest('Notification not found or unauthorized access', 'updateNotificationReadStatus'));
            }
            throw new Error('Notification not found or unauthorized access');
        }

        return await ActivityNotifcationsModel.findByIdAndUpdate(
            notificationId,
            { read },
            { new: true }
        );
    } catch (error) {
        console.error('Error updating notification read status:', error);
        if (next) {
            throw next(apiError.internal(error, 'updateNotificationReadStatus'));
        }
        throw error;
    }
};

/**
 * Mark all notifications as read for a user
 * @param {string} userId - The user ID
 * @param {Object} next - Express next middleware function
 * @returns {Promise<{modifiedCount: number}>} Result with count of modified documents
 */
export const markAllNotificationsAsRead = async (userId, next) => {
    try {
        const result = await ActivityNotifcationsModel.updateMany(
            { userId, read: false },
            { read: true }
        );

        return { modifiedCount: result.modifiedCount };
    } catch (error) {
        console.error('Error marking all notifications as read:', error);
        if (next) {
            throw next(apiError.internal(error, 'markAllNotificationsAsRead'));
        }
        throw error;
    }
};

/**
 * Get unread notifications count for a user
 * @param {string} userId - The user ID
 * @returns {Promise<number>} Count of unread notifications
 */
export const getUnreadNotificationsCount = async (userId) => {
    try {
        return await ActivityNotifcationsModel.countDocuments({ userId, read: false });
    } catch (error) {
        console.error('Error getting unread notifications count:', error);
        throw error;
    }
};
