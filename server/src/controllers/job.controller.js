import Job from '../models/Job.js';

export const createJob = async (req, res) => {
  const { title, description, tasks, requiredSkills, experienceYears, salary, workMode, location } = req.body;
  if (!title || !['remote', 'onsite', 'hybrid'].includes(workMode)) {
    return res.status(400).json({ message: 'title and a valid workMode are required' });
  }
  const job = await Job.create({
    company: req.user._id,
    title, description, tasks, requiredSkills, experienceYears, salary, workMode, location,
  });
  res.status(201).json(job);
};

export const listJobs = async (req, res) => {
  const { workMode, search } = req.query;
  const filter = { isOpen: true };
  if (workMode) filter.workMode = workMode;
  if (search) filter.title = { $regex: search, $options: 'i' };

  const jobs = await Job.find(filter)
    .populate('company', 'name')
    .sort({ createdAt: -1 });
  res.json(jobs);
};

export const getJob = async (req, res) => {
  const job = await Job.findById(req.params.id).populate('company', 'name');
  if (!job) return res.status(404).json({ message: 'Job not found' });
  res.json(job);
};

export const myJobs = async (req, res) => {
  res.json(await Job.find({ company: req.user._id }).sort({ createdAt: -1 }));
};


export const updateJob = async (req, res) => {
  delete req.body.company;
  const job = await Job.findOneAndUpdate(
    { _id: req.params.id, company: req.user._id },
    req.body,
    { new: true, runValidators: true }
  );
  if (!job) return res.status(404).json({ message: 'Job not found' });
  res.json(job);
};

export const deleteJob = async (req, res) => {
  const job = await Job.findOneAndDelete({ _id: req.params.id, company: req.user._id });
  if (!job) return res.status(404).json({ message: 'Job not found' });
  res.json({ message: 'Deleted' });
};