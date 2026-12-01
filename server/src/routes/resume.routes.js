import { Router } from 'express';
import { protect, restrictTo } from '../middleware/auth.js';
import { getMyResume, saveMyResume } from '../controllers/resume.controller.js';

const router = Router();

router.use(protect, restrictTo('jobseeker'));

router.get('/me', getMyResume);
router.put('/me', saveMyResume);

export default router;