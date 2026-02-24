import { Router } from 'express';
import controller from './controller.js';
import { isAuthorized } from '../../../middleware/index.js';

const router = Router();

router.get('/', controller.getReferrals);
router.get('/lookup', controller.getReferralsLookup);

export default router;
