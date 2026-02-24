import { Router } from 'express';
import controller from './controller.js';
import { isAuthorized } from '../../middleware/index.js';
import { upload } from '../../middleware/multter.js';

const router = Router();

const fileUpload = upload.fields([
    { name: 'images', maxCount: 25 },
    { name: 'files', maxCount: 25 },
    { name: 'videos', maxCount: 10 }
]);

router
    .post('/upload', isAuthorized, fileUpload, controller.uploadFiles)
    .get('/', isAuthorized, controller.getUserFiles)
    .get('/:fileId', isAuthorized, controller.getFile)
    .delete('/:fileId', isAuthorized, controller.deleteFile)
    .get('/download/:fileId', isAuthorized, controller.downloadFile)

export default router;
