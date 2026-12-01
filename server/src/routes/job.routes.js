import { Router } from 'express';
import { protect, restrictTo } from '../middleware/auth.js';
import {
  createJob, listJobs, getJob, myJobs, updateJob, deleteJob,
} from '../controllers/job.controller.js';

const router = Router();

router.use(protect);

router.get('/', listJobs);
router.get('/mine', restrictTo('company'), myJobs); // must be before '/:id'
router.get('/:id', getJob);
router.post('/', restrictTo('company'), createJob);
router.put('/:id', restrictTo('company'), updateJob);
router.delete('/:id', restrictTo('company'), deleteJob);

export default router;