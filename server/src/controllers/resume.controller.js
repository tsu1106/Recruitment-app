import Resume from '../models/Resume.js';

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const list = (arr, maxItems, maxLen) =>
  Array.isArray(arr) ? arr.map((s) => str(s, maxLen)).filter(Boolean).slice(0, maxItems) : [];
const arr = (a, max) => (Array.isArray(a) ? a.slice(0, max) : []);

export const getMyResume = async (req, res) => {
  const resume = await Resume.findOne({ user: req.user._id });
  if (!resume) return res.status(404).json({ message: 'No resume yet' });
  res.json(resume);
};

export const saveMyResume = async (req, res) => {
  const b = req.body;

  const data = {
    headline: str(b.headline, 100),
    summary: str(b.summary, 1000),
    skills: list(b.skills, 30, 40),
    languages: list(b.languages, 10, 30),
    experience: arr(b.experience, 10).map((e) => ({
      title: str(e.title, 100),
      company: str(e.company, 100),
      startDate: e.startDate || null,
      endDate: e.endDate || null,
      description: str(e.description, 800),
    })),
    education: arr(b.education, 5).map((e) => ({
      degree: str(e.degree, 100),
      school: str(e.school, 100),
      year: Number(e.year) || null,
    })),
  };

  if (data.skills.length === 0) {
    return res.status(400).json({ message: 'Add at least one skill' });
  }

  const resume = await Resume.findOneAndUpdate({ user: req.user._id }, data, {
    new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true,
  });
  res.json(resume);
};