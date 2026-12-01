import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true },
  headline: String,
  summary: String,
  skills: [String],
  experience: [{
    title: String, company: String,
    startDate: Date, endDate: Date, description: String,
  }],
  education: [{ degree: String, school: String, year: Number }],
  languages: [String],
}, { timestamps: true });

export default mongoose.model('Resume', resumeSchema);