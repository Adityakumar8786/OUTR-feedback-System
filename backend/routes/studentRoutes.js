const express = require('express');
const router = express.Router();
const { verifyToken, requireRole } = require('../middleware/auth');
const { getStudentProfile, getStudentSubjects, submitFeedback } = require('../controllers/studentController');

router.use(verifyToken, requireRole('student'));

router.get('/profile',  getStudentProfile);
router.get('/subjects', getStudentSubjects);
router.post('/feedback', submitFeedback);

module.exports = router;
