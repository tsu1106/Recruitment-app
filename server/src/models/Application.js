import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema({
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  resumeSnapshot: Object,
  score: { type: Number, min: 0, max: 100 },
  aiAnalysis: { strengths: [String], gaps: [String], summary: String },
  scoringStatus: { type: String, enum: ['pending', 'done', 'failed'], default: 'pending' },
  status: {
    type: String,
    enum: ['pending', 'interview', 'accepted', 'rejected'],
    default: 'pending',
  },
  interviewDate: Date,
}, { timestamps: true });

// one application per job per user
applicationSchema.index({ job: 1, applicant: 1 }, { unique: true });

export default mongoose.model('Application', applicationSchema);