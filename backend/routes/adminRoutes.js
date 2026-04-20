const express = require('express');
const router = express.Router();
const multer = require('multer');
const { verifyToken, requireRole } = require('../middleware/auth');
const {
  getDepartments, createDepartment, updateDepartment, deleteDepartment,
  getBranches, createBranch, updateBranch, deleteBranch,
  getSubjects, createSubject, updateSubject, deleteSubject,
  getTeachers, createTeacher, updateTeacher, deleteTeacher,
  getAllStudents, createStudent, updateStudent, deleteStudent, resetStudentPassword, bulkUploadStudents,
  getAssignments, createAssignment, deleteAssignment,
  getFeedbackWindows, createFeedbackWindow, toggleFeedbackWindow,
  getAdminReport,
  getAllHODs, createHOD, updateHOD, deleteHOD
} = require('../controllers/adminController');

const upload = multer({ dest: 'uploads/' });

router.use(verifyToken, requireRole('admin'));

// Departments
router.get('/departments',        getDepartments);
router.post('/departments',       createDepartment);
router.put('/departments/:id',    updateDepartment);
router.delete('/departments/:id', deleteDepartment);

// Branches
router.get('/branches',        getBranches);
router.post('/branches',       createBranch);
router.put('/branches/:id',    updateBranch);
router.delete('/branches/:id', deleteBranch);

// Subjects
router.get('/subjects',        getSubjects);
router.post('/subjects',       createSubject);
router.put('/subjects/:id',    updateSubject);
router.delete('/subjects/:id', deleteSubject);

// Teachers
router.get('/teachers',        getTeachers);
router.post('/teachers',       createTeacher);
router.put('/teachers/:id',    updateTeacher);
router.delete('/teachers/:id', deleteTeacher);

// HODs
router.get('/hods',        getAllHODs);
router.post('/hods',       createHOD);
router.put('/hods/:id',    updateHOD);
router.delete('/hods/:id', deleteHOD);

// Students — bulk-upload MUST come before /:id
router.post('/students/bulk-upload',         upload.single('file'), bulkUploadStudents);
router.get('/students',                      getAllStudents);
router.post('/students',                     createStudent);
router.put('/students/:id',                  updateStudent);
router.delete('/students/:id',               deleteStudent);
router.patch('/students/:id/reset-password', resetStudentPassword);

// Assignments
router.get('/assignments',        getAssignments);
router.post('/assignments',       createAssignment);
router.delete('/assignments/:id', deleteAssignment);

// Feedback Windows
router.get('/feedback-windows',              getFeedbackWindows);
router.post('/feedback-windows',             createFeedbackWindow);
router.patch('/feedback-windows/:id/toggle', toggleFeedbackWindow);

// Report
router.get('/report', getAdminReport);

module.exports = router;
