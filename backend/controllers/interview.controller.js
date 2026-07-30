const pdfParse = require('pdf-parse');
const Session = require('../models/Session');
const { generateQuestions, scoreAnswer } = require('../utils/groq');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');

// POST /api/interview/start
const startInterview = asyncHandler(async (req, res) => {
  const { jobDescription } = req.body;
  const file = req.file;

  if (!file || !jobDescription) {
    throw new ApiError(400, 'Resume PDF and job description are required.');
  }

  const parsed = await pdfParse(file.buffer);
  const resumeText = parsed.text.slice(0, 4000);

  const { jobTitle, company, questions } = await generateQuestions(resumeText, jobDescription);

  const session = await Session.create({
    userId: req.user.id,
    jobTitle,
    company,
    resumeText,
    jobDescription,
    questions: questions.map((q) => ({
      ...q,
      score: null,
      answer: '',
      feedback: '',
      betterAnswer: '',
    })),
    status: 'in_progress',
  });

  res.status(201).json(new ApiResponse(201, { session }, 'Interview started.'));
});

// POST /api/interview/:sessionId/answer
const submitAnswer = asyncHandler(async (req, res) => {
  const { sessionId } = req.params;
  const { questionId, answer } = req.body;

  if (questionId === undefined || !answer) {
    throw new ApiError(400, 'questionId and answer are required.');
  }

  const session = await Session.findOne({ _id: sessionId, userId: req.user.id });
  if (!session) throw new ApiError(404, 'Session not found.');

  const q = session.questions.find((question) => question.id === questionId);
  if (!q) throw new ApiError(404, 'Question not found.');
  if (q.score !== null) throw new ApiError(400, 'Already answered.');

  const result = await scoreAnswer(q.question, q.type, answer);

  q.answer = answer;
  q.score = result.score;
  q.feedback = result.feedback;
  q.strengths = result.strengths;
  q.improvements = result.improvements;
  q.betterAnswer = result.betterAnswer;
  q.answeredAt = new Date();

  const allAnswered = session.questions.every((question) => question.score !== null);
  if (allAnswered) {
    const total = session.questions.reduce((sum, question) => sum + question.score, 0);
    session.totalScore = Math.round((total / session.questions.length) * 10) / 10;
    session.status = 'completed';
    session.completedAt = new Date();
  }

  await session.save();

  res.json(
    new ApiResponse(
      200,
      {
        score: result.score,
        feedback: result.feedback,
        strengths: result.strengths,
        improvements: result.improvements,
        betterAnswer: result.betterAnswer,
        sessionComplete: allAnswered,
        totalScore: session.totalScore,
      },
      'Answer submitted.'
    )
  );
});

// GET /api/interview/:sessionId
const getSession = asyncHandler(async (req, res) => {
  const { sessionId } = req.params;

  const session = await Session.findOne({ _id: sessionId, userId: req.user.id });
  if (!session) throw new ApiError(404, 'Session not found.');

  res.json(new ApiResponse(200, { session }, 'Session fetched.'));
});

// GET /api/interview/history
const getHistory = asyncHandler(async (req, res) => {
  const sessions = await Session.find({ userId: req.user.id })
    .select('jobTitle company totalScore status createdAt completedAt')
    .sort({ createdAt: -1 });

  res.json(new ApiResponse(200, { sessions }, 'History fetched.'));
});

// DELETE /api/interview/:sessionId
const deleteSession = asyncHandler(async (req, res) => {
  const { sessionId } = req.params;

  const session = await Session.findOneAndDelete({ _id: sessionId, userId: req.user.id });
  if (!session) throw new ApiError(404, 'Session not found.');

  res.json(new ApiResponse(200, null, 'Session deleted.'));
});

module.exports = { startInterview, submitAnswer, getSession, getHistory, deleteSession };
