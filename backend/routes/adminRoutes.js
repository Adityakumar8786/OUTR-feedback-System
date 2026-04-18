const express = require('express');
const router = express.Router();
const multer = require('multer');
const { verifyToken, requireRole } = require('../middleware/auth');
const {
  getDepartments, createDepartment, updateDepartment, deleteDepartment,
  getBranches, createBranch, updateBranch, deleteBranch,
  getSubjects, createSubject, updateSubject, deleteSubject,
  getTeachers, createTeacher, updateTeacher, deleteTeacher,
  getAssignments, createAssignment, deleteAssignment,
  getFeedbackWindows, createFeedbackWindow, toggleFeedbackWindow,
  getAdminReport,
  getAllStudents, createStudent, updateStudent, deleteStudent, resetStudentPassword, bulkUploadStudents
} = require('../controllers/adminController');

const upload = multer({ dest: 'uploads/' });

router.use(verifyToken, requireRole('admin'));

router.get('/departments', getDepartments);
router.post('/departments', createDepartment);
router.put('/departments/:id', updateDepartment);
router.delete('/departments/:id', deleteDepartment);

router.get('/branches', getBranches);
router.post('/branches', createBranch);
router.put('/branches/:id', updateBranch);
router.delete('/branches/:id', deleteBranch);

router.get('/subjects', getSubjects);
router.post('/subjects', createSubject);
router.put('/subjects/:id', updateSubject);
router.delete('/subjects/:id', deleteSubject);

router.get('/teachers', getTeachers);
router.post('/teachers', createTeacher);
router.put('/teachers/:id', updateTeacher);
router.delete('/teachers/:id', deleteTeacher);

router.get('/assignments', getAssignments);
router.post('/assignments', createAssignment);
router.delete('/assignments/:id', deleteAssignment);

router.get('/feedback-windows', getFeedbackWindows);
router.post('/feedback-windows', createFeedbackWindow);
router.patch('/feedback-windows/:id/toggle', toggleFeedbackWindow);

router.get('/report', getAdminReport);

router.get('/students', getAllStudents);
router.post('/students', createStudent);
router.put('/students/:id', updateStudent);
router.delete('/students/:id', deleteStudent);
router.patch('/students/:id/reset-password', resetStudentPassword);
router.post('/students/bulk-upload', upload.single('file'), bulkUploadStudents);

module.exports = router;
