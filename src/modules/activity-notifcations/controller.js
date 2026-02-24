import { apiError } from '../../utils/index.js';
import { MESSEGES } from '../../constants/index.js';
import {
    createNotification,
    getUserNotifications,
    updateNotificationReadStatus,
    markAllNotificationsAsRead,
    getUnreadNotificationsCount
} from './services.js';
import { validateNotificationQuery, validateUpdateNotification } from './validation.js';

/**
 * Get all notifications for the authenticated user with pagination
 */
export const getUserNotificationsHandler = async (req, res, next) => {
    try {
        const validationResult = validateNotificationQuery(req.query);
        if (validationResult.error) {
            return next(apiError.badRequest(validationResult.msg, 'getUserNotifications'));
        }

        const pageNum = parseInt(req.query.page) || 1;
        const limitNum = parseInt(req.query.limit) || 10;
        const sortField = req.query.sortField || 'createdAt';
        const sortOrder = req.query.sortOrder || 'desc';

        const { notifications, totalCount, totalPages } = await getUserNotifications(
            req.userId,
            {
                page: pageNum,
                limit: limitNum,
                sortField,
                sortOrder
            }
        );

        // Get unread count
        const unreadCount = await getUnreadNotificationsCount(req.userId);

        return res.status(200).json({
            isSuccess: true,
            message: 'Notifications retrieved successfully',
            data: notifications,
            pagination: {
                totalNotifications: totalCount,
                totalPages,
                currentPage: pageNum,
                limit: limitNum,
                unreadCount
            }
        });
    } catch (error) {
        console.error('Error fetching user notifications:', error);
        return next(apiError.internal(error, 'getUserNotifications'));
    }
};

/**
 * Update notification read status
 */
export const updateNotificationReadStatusHandler = async (req, res, next) => {
    try {
        const validationResult = validateUpdateNotification(req.body);
        if (validationResult.error) {
            return next(apiError.badRequest(validationResult.msg, 'updateNotificationReadStatus'));
        }

        const { notificationId, read } = req.body;

        const updatedNotification = await updateNotificationReadStatus(
            notificationId,
            read,
            req.userId,
            next
        );

        return res.status(200).json({
            isSuccess: true,
            message: 'Notification updated successfully',
            data: updatedNotification
        });
    } catch (error) {
        console.error('Error updating notification read status:', error);
        return next(apiError.internal(error, 'updateNotificationReadStatus'));
    }
};

/**
 * Mark all notifications as read
 */
export const markAllAsReadHandler = async (req, res, next) => {
    try {
        const result = await markAllNotificationsAsRead(req.userId, next);

        return res.status(200).json({
            isSuccess: true,
            message: 'All notifications marked as read',
            data: result
        });
    } catch (error) {
        console.error('Error marking all notifications as read:', error);
        return next(apiError.internal(error, 'markAllAsRead'));
    }
};

export default {
    getUserNotifications: getUserNotificationsHandler,
    updateNotificationReadStatus: updateNotificationReadStatusHandler,
    markAllAsRead: markAllAsReadHandler
};
