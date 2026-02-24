import { Router } from 'express'
import { isAuthorized } from '../../middleware/index.js'
import notificationController from './controller.js';



const router = Router()

router
    .get('/', isAuthorized, notificationController.getUserNotifications)
    .patch('/read-status', isAuthorized, notificationController.updateNotificationReadStatus)
    .patch('/mark-all-read', isAuthorized, notificationController.markAllAsRead)



export default router
