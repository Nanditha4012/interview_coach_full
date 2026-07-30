const express = require('express');
const multer = require('multer');
const {
  startInterview,
  submitAnswer,
  getSession,
  getHistory,
  deleteSession,
} = require('../controllers/interview.controller');
const authenticate = require('../middlewares/authenticate');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== 'application/pdf') {
      return cb(new Error('Only PDF files are allowed.'));
    }
    cb(null, true);
  },
});

const router = express.Router();

router.use(authenticate);

router.get('/history', getHistory);
router.post('/start', upload.single('resume'), startInterview);
router.post('/:sessionId/answer', submitAnswer);
router.get('/:sessionId', getSession);
router.delete('/:sessionId', deleteSession);

module.exports = router;
