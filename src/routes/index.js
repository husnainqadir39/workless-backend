
import express from 'express'
import users from '../modules/users/router.js'
import projects from '../modules/projects/router.js'
import skills from '../modules/users/skills/router.js'
import filesRouter from '../modules/files/router.js'
import activityNotifcations from '../modules/activity-notifcations/router.js'
import adminRouter from '../modules/admin/router.js'

export default (app) => {
    const apiV1Router = express.Router()
    apiV1Router.use('/users', users)
    apiV1Router.use('/projects', projects)
    apiV1Router.use('/skills', skills)
    apiV1Router.use('/files', filesRouter)
    apiV1Router.use('/activity-notifications', activityNotifcations)
    apiV1Router.use('/admin', adminRouter)
    app.use('/api/v1', apiV1Router)
}
