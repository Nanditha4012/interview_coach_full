const express = require('express');
const { getReport } = require('../controllers/report.controller');
const authenticate = require('../middlewares/authenticate');

const router = express.Router();

router.get('/:sessionId', authenticate, getReport);

module.exports = router;
