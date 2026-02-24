import { Router } from 'express';
import controller from './controller.js';
import { isAuthorized } from '../../../middleware/index.js';

const router = Router();


router.get('/', controller.getSkills);
router.get('/lookup', controller.getSkillsLookup);

// Export the router
export default router;
