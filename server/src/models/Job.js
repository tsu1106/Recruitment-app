import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema({
  company: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: String,
  tasks: [String],
  requiredSkills: [String],
  experienceYears: Number,
  salary: { min: Number, max: Number, currency: { type: String, default: 'USD' } },
  workMode: { type: String, enum: ['remote', 'onsite', 'hybrid'], required: true },
  location: String,
  isOpen: { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.model('Job', jobSchema);