import express from 'express';
import { emailTest, sendProjectEmails } from './controller.js';
import { isAdminSecret } from '../../middleware/auth.js';

const router = express.Router();

router.get('/email-test', isAdminSecret, emailTest);
router.post('/send-project-emails', isAdminSecret, sendProjectEmails);

export default router;
