const Session = require('../models/Session');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');

// GET /api/report/:sessionId
const getReport = asyncHandler(async (req, res) => {
  const { sessionId } = req.params;

  const session = await Session.findOne({ _id: sessionId, userId: req.user.id });
  if (!session) throw new ApiError(404, 'Session not found.');

  const breakdown = session.questions.map((q) => ({
    id: q.id,
    question: q.question,
    type: q.type,
    answer: q.answer,
    score: q.score,
    feedback: q.feedback,
    strengths: q.strengths,
    improvements: q.improvements,
    betterAnswer: q.betterAnswer,
  }));

  res.json(
    new ApiResponse(
      200,
      {
        sessionId: session._id,
        jobTitle: session.jobTitle,
        company: session.company,
        status: session.status,
        totalScore: session.totalScore,
        breakdown,
        createdAt: session.createdAt,
        completedAt: session.completedAt,
      },
      'Report fetched.'
    )
  );
});

module.exports = { getReport };
