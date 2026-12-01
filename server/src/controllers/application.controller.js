import mongoose from 'mongoose';
import Application from '../models/Application.js';
import Job from '../models/Job.js';
import Resume from '../models/Resume.js';
import { scoreResume } from '../services/gemini.service.js';

const THRESHOLD = 50;
const STATUSES = ['pending', 'interview', 'accepted', 'rejected'];

const runScoring = async (application, job) => {
  try {
    const { score, aiAnalysis } = await scoreResume(job, application.resumeSnapshot);
    application.score = score;
    application.aiAnalysis = aiAnalysis;
    application.scoringStatus = 'done';
  } catch (err) {
    console.error('Scoring failed:', err.status ?? err.message);
    application.scoringStatus = 'failed';
  }
  await application.save();
};

const findForCompany = async (id, companyId) => {
  if (!mongoose.isValidObjectId(id)) return null;
  const application = await Application.findById(id)
    .populate('job')
    .populate('applicant', 'name email');
  if (!application || String(application.job.company) !== String(companyId)) return null;
  return application;
};

// JOBSEEKER: apply to a job
export const applyToJob = async (req, res) => {
  const { jobId } = req.body;
  if (!mongoose.isValidObjectId(jobId)) {
    return res.status(400).json({ message: 'Valid jobId required' });
  }

  const job = await Job.findById(jobId);
  if (!job || !job.isOpen) return res.status(404).json({ message: 'Job not found or closed' });

  const resume = await Resume.findOne({ user: req.user._id });
  if (!resume) return res.status(400).json({ message: 'Complete your resume before applying' });
  if (!resume.skills?.length) {
    return res.status(400).json({ message: 'Add at least one skill to your resume before applying' });
  }
  if (await Application.exists({ job: job._id, applicant: req.user._id })) {
    return res.status(409).json({ message: 'You already applied to this job' });
  }

  const { _id, __v, user, createdAt, updatedAt, ...snapshot } = resume.toObject();

  const application = await Application.create({
    job: job._id,
    applicant: req.user._id,
    resumeSnapshot: snapshot,
  });

  runScoring(application, job).catch((e) => console.error('Background scoring error:', e));

  res.status(201).json({
    message: 'Application sent',
    id: application._id,
    status: application.status,
  });
};

// JOBSEEKER: my applications (no score shown)
export const myApplications = async (req, res) => {
  const applications = await Application.find({ applicant: req.user._id })
    .select('job status interviewDate createdAt')
    .populate('job', 'title workMode location')
    .sort({ createdAt: -1 });
  res.json(applications);
};

// COMPANY: applicants of one of my jobs
export const jobApplicants = async (req, res) => {
  const job = await Job.findOne({ _id: req.params.jobId, company: req.user._id });
  if (!job) return res.status(404).json({ message: 'Job not found' });

  const showLow = req.query.showLowScores === 'true';
  const base = { job: job._id };
  const filter = showLow
    ? base
    : { ...base, $or: [{ score: { $gte: THRESHOLD } }, { score: null }] };

  const applications = await Application.find(filter)
    .select('-resumeSnapshot')
    .populate('applicant', 'name email')
    .sort({ score: -1, createdAt: -1 });

  const hiddenCount = await Application.countDocuments({ ...base, score: { $lt: THRESHOLD } });

  res.json({ hiddenCount, applications });
};

// COMPANY: one application with full resume
export const getApplication = async (req, res) => {
  const application = await findForCompany(req.params.id, req.user._id);
  if (!application) return res.status(404).json({ message: 'Application not found' });
  res.json(application);
};

// COMPANY: change status (interview / accepted / rejected)
export const updateStatus = async (req, res) => {
  const { status, interviewDate } = req.body;
  if (!STATUSES.includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }
  const application = await findForCompany(req.params.id, req.user._id);
  if (!application) return res.status(404).json({ message: 'Application not found' });

  application.status = status;
  if (interviewDate) application.interviewDate = interviewDate;
  await application.save();
  res.json(application);
};

// COMPANY: retry scoring if it failed
export const rescore = async (req, res) => {
  const application = await findForCompany(req.params.id, req.user._id);
  if (!application) return res.status(404).json({ message: 'Application not found' });
  if (application.scoringStatus === 'done') {
    return res.status(400).json({ message: 'Already scored' });
  }
  await runScoring(application, application.job);
  res.json(application);
};