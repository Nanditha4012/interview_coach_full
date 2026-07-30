const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true },
    question: { type: String, required: true },
    type: {
      type: String,
      enum: ['technical', 'behavioral', 'situational', 'role-specific'],
      required: true,
    },
    answer: { type: String, default: '' },
    score: { type: Number, default: null },
    feedback: { type: String, default: '' },
    strengths: { type: [String], default: [] },
    improvements: { type: [String], default: [] },
    betterAnswer: { type: String, default: '' },
    answeredAt: { type: Date, default: null },
  },
  { _id: false }
);

const sessionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  jobTitle: { type: String, default: '' },
  company: { type: String, default: '' },
  resumeText: { type: String, required: true },
  jobDescription: { type: String, required: true },
  questions: { type: [questionSchema], default: [] },
  totalScore: { type: Number, default: null },
  status: {
    type: String,
    enum: ['in_progress', 'completed'],
    default: 'in_progress',
  },
  createdAt: { type: Date, default: Date.now },
  completedAt: { type: Date, default: null },
});

module.exports = mongoose.model('Session', sessionSchema);
