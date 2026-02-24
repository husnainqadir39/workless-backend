import { Router } from 'express'
import controller from './controller.js'
import { isAuthorized, isNotContractor } from '../../middleware/index.js'

const router = Router()

router 

    //Client Routes
    .post('/create-project', isAuthorized, isNotContractor, controller.createProject)
    .put('/update-project', isAuthorized, controller.updateProject)
    .delete('/:projectId', isAuthorized, isNotContractor, controller.deleteProject)
    .patch('/update-project/state', isAuthorized, isNotContractor, controller.updateProjectState)
    .post('/hire-contractor', isAuthorized, controller.hireContractor)

    //General Routes
    .get('/statistics', isAuthorized, controller.getProjectStatistics)
    .get('/', isAuthorized, controller.getProjects)
    .get('/:projectId', isAuthorized, controller.getProject)
    .post('/:projectId/messages', isAuthorized, controller.addProjectMessage)
    .patch('/:projectId/:messageId', isAuthorized, controller.editProjectMessage)

    .get('/:projectId/messages', isAuthorized, controller.getProjectMessages)
    .get('/:projectId/files', isAuthorized, controller.getProjectFiles)
    .patch('/delete-attachment/:projectId/:fileId', isAuthorized, controller.deleteFileByProject)


//Contractor Routes


export default router
