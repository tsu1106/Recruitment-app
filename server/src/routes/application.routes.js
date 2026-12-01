import { Router } from 'express';
import { protect, restrictTo } from '../middleware/auth.js';
import {
  applyToJob, myApplications, jobApplicants, getApplication, updateStatus, rescore,
} from '../controllers/application.controller.js';
import rateLimit from 'express-rate-limit';

const applyLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  message: { message: 'Too many applications, try again later' },
});
const router = Router();

router.use(protect);

router.post('/', restrictTo('jobseeker'), applyLimiter, applyToJob);
router.get('/mine', restrictTo('jobseeker'), myApplications);
router.get('/job/:jobId', restrictTo('company'), jobApplicants);
router.get('/:id', restrictTo('company'), getApplication);
router.patch('/:id/status', restrictTo('company'), updateStatus);
router.post('/:id/rescore', restrictTo('company'), rescore);

export default router;