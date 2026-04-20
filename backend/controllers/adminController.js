const bcrypt = require('bcryptjs');
const db = require('../config/db');
const csv = require('csv-parser');
const fs = require('fs');

// ─── DEPARTMENTS ────────────────────────────────────────
const getDepartments = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM departments ORDER BY name');
    res.json(rows);
  } catch (err) {
    console.error('[ADMIN] getDepartments:', err.message);
    res.status(500).json({ message: 'Failed to get departments', error: err.message });
  }
};

const createDepartment = async (req, res) => {
  const { name, code } = req.body;
  if (!name || !code) return res.status(400).json({ message: 'Name and code are required' });
  try {
    const [r] = await db.query('INSERT INTO departments (name, code) VALUES (?, ?)', [name.trim(), code.trim().toUpperCase()]);
    res.status(201).json({ id: r.insertId, name, code });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Department name or code already exists' });
    console.error('[ADMIN] createDepartment:', err.message);
    res.status(500).json({ message: 'Failed to create department', error: err.message });
  }
};

const updateDepartment = async (req, res) => {
  const { name, code } = req.body;
  try {
    await db.query('UPDATE departments SET name=?, code=? WHERE id=?', [name, code.toUpperCase(), req.params.id]);
    res.json({ message: 'Department updated' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update department', error: err.message });
  }
};

const deleteDepartment = async (req, res) => {
  try {
    await db.query('DELETE FROM departments WHERE id=?', [req.params.id]);
    res.json({ message: 'Department deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete department', error: err.message });
  }
};

// ─── BRANCHES ───────────────────────────────────────────
const getBranches = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT b.*, d.name AS department_name
      FROM branches b JOIN departments d ON b.department_id = d.id
      ORDER BY b.name`);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Failed to get branches', error: err.message });
  }
};

const createBranch = async (req, res) => {
  const { name, code, department_id } = req.body;
  if (!name || !code || !department_id) return res.status(400).json({ message: 'All fields required' });
  try {
    const [r] = await db.query('INSERT INTO branches (name, code, department_id) VALUES (?, ?, ?)', [name, code.toUpperCase(), department_id]);
    res.status(201).json({ id: r.insertId, name, code, department_id });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Branch already exists in this department' });
    res.status(500).json({ message: 'Failed to create branch', error: err.message });
  }
};

const updateBranch = async (req, res) => {
  const { name, code, department_id } = req.body;
  try {
    await db.query('UPDATE branches SET name=?, code=?, department_id=? WHERE id=?', [name, code, department_id, req.params.id]);
    res.json({ message: 'Branch updated' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update branch', error: err.message });
  }
};

const deleteBranch = async (req, res) => {
  try {
    await db.query('DELETE FROM branches WHERE id=?', [req.params.id]);
    res.json({ message: 'Branch deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete branch', error: err.message });
  }
};

// ─── SUBJECTS ───────────────────────────────────────────
const getSubjects = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT s.*, d.name AS department_name
      FROM subjects s JOIN departments d ON s.department_id = d.id
      ORDER BY s.name`);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Failed to get subjects', error: err.message });
  }
};

const createSubject = async (req, res) => {
  const { name, code, department_id, semester, credits } = req.body;
  if (!name || !code || !department_id || !semester) return res.status(400).json({ message: 'Name, code, department and semester are required' });
  try {
    const [r] = await db.query(
      'INSERT INTO subjects (name, code, department_id, semester, credits) VALUES (?, ?, ?, ?, ?)',
      [name, code.toUpperCase(), department_id, semester, credits || 3]
    );
    res.status(201).json({ id: r.insertId });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Subject code already exists' });
    res.status(500).json({ message: 'Failed to create subject', error: err.message });
  }
};

const updateSubject = async (req, res) => {
  const { name, code, department_id, semester, credits } = req.body;
  try {
    await db.query('UPDATE subjects SET name=?,code=?,department_id=?,semester=?,credits=? WHERE id=?',
      [name, code, department_id, semester, credits, req.params.id]);
    res.json({ message: 'Subject updated' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update subject', error: err.message });
  }
};

const deleteSubject = async (req, res) => {
  try {
    await db.query('DELETE FROM subjects WHERE id=?', [req.params.id]);
    res.json({ message: 'Subject deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete subject', error: err.message });
  }
};

// ─── TEACHERS ───────────────────────────────────────────
const getTeachers = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT t.id, t.employee_id, t.designation, t.department_id,
             u.name, u.email, u.is_active, d.name AS department_name
      FROM teachers t
      JOIN users u ON t.user_id = u.id
      JOIN departments d ON t.department_id = d.id
      ORDER BY u.name`);
    res.json(rows);
  } catch (err) {
    console.error('[ADMIN] getTeachers:', err.message);
    res.status(500).json({ message: 'Failed to get teachers', error: err.message });
  }
};

const createTeacher = async (req, res) => {
  const { name, email, password, employee_id, department_id, designation } = req.body;
  if (!name || !email || !password || !employee_id || !department_id)
    return res.status(400).json({ message: 'Name, email, password, employee ID and department are required' });
  try {
    const [ex] = await db.query('SELECT id FROM users WHERE email=?', [email]);
    if (ex.length > 0) return res.status(409).json({ message: 'Email already registered' });
    const hashed = await bcrypt.hash(password, 10);
    const [ur] = await db.query('INSERT INTO users (name,email,password,role,department_id) VALUES (?,?,?,?,?)',
      [name, email, hashed, 'teacher', department_id]);
    await db.query('INSERT INTO teachers (user_id,employee_id,department_id,designation) VALUES (?,?,?,?)',
      [ur.insertId, employee_id, department_id, designation || null]);
    res.status(201).json({ message: 'Teacher created successfully' });
  } catch (err) {
    console.error('[ADMIN] createTeacher:', err.message);
    res.status(500).json({ message: 'Failed to create teacher', error: err.message });
  }
};

const updateTeacher = async (req, res) => {
  const { name, employee_id, department_id, designation } = req.body;
  try {
    const [t] = await db.query('SELECT user_id FROM teachers WHERE id=?', [req.params.id]);
    if (!t.length) return res.status(404).json({ message: 'Teacher not found' });
    await db.query('UPDATE users SET name=?,department_id=? WHERE id=?', [name, department_id, t[0].user_id]);
    await db.query('UPDATE teachers SET employee_id=?,department_id=?,designation=? WHERE id=?',
      [employee_id, department_id, designation, req.params.id]);
    res.json({ message: 'Teacher updated' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update teacher', error: err.message });
  }
};

const deleteTeacher = async (req, res) => {
  try {
    const [t] = await db.query('SELECT user_id FROM teachers WHERE id=?', [req.params.id]);
    if (!t.length) return res.status(404).json({ message: 'Teacher not found' });
    await db.query('DELETE FROM users WHERE id=?', [t[0].user_id]);
    res.json({ message: 'Teacher deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete teacher', error: err.message });
  }
};

// ─── STUDENTS ───────────────────────────────────────────
const getAllStudents = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT s.id, s.roll_number, s.year, s.semester, s.section,
             u.name, u.email, u.is_active, b.name AS branch_name, b.id AS branch_id
      FROM students s
      JOIN users u ON s.user_id = u.id
      JOIN branches b ON s.branch_id = b.id
      ORDER BY u.name`);
    res.json(rows);
  } catch (err) {
    console.error('[ADMIN] getAllStudents:', err.message);
    res.status(500).json({ message: 'Failed to get students', error: err.message });
  }
};

const createStudent = async (req, res) => {
  const { name, email, password, roll_number, branch_id, year, semester, section } = req.body;
  if (!name || !email || !roll_number || !branch_id || !year || !semester || !section)
    return res.status(400).json({ message: 'All fields are required' });
  try {
    const [ex] = await db.query('SELECT id FROM users WHERE email=?', [email]);
    if (ex.length > 0) return res.status(409).json({ message: 'Email already registered' });
    const [exR] = await db.query('SELECT id FROM students WHERE roll_number=?', [roll_number]);
    if (exR.length > 0) return res.status(409).json({ message: 'Roll number already exists' });
    const finalPassword = (password && password.trim()) ? password : roll_number;
    const hashed = await bcrypt.hash(finalPassword, 10);
    const [ur] = await db.query('INSERT INTO users (name,email,password,role) VALUES (?,?,?,?)',
      [name, email, hashed, 'student']);
    await db.query('INSERT INTO students (user_id,roll_number,branch_id,year,semester,section) VALUES (?,?,?,?,?,?)',
      [ur.insertId, roll_number, branch_id, year, semester, section]);
    res.status(201).json({ message: 'Student created', defaultPassword: finalPassword });
  } catch (err) {
    console.error('[ADMIN] createStudent:', err.message);
    res.status(500).json({ message: 'Failed to create student', error: err.message });
  }
};

const updateStudent = async (req, res) => {
  const { name, branch_id, year, semester, section } = req.body;
  try {
    const [s] = await db.query('SELECT user_id FROM students WHERE id=?', [req.params.id]);
    if (!s.length) return res.status(404).json({ message: 'Student not found' });
    await db.query('UPDATE users SET name=? WHERE id=?', [name, s[0].user_id]);
    await db.query('UPDATE students SET branch_id=?,year=?,semester=?,section=? WHERE id=?',
      [branch_id, year, semester, section, req.params.id]);
    res.json({ message: 'Student updated' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update student', error: err.message });
  }
};

const deleteStudent = async (req, res) => {
  try {
    const [s] = await db.query('SELECT user_id FROM students WHERE id=?', [req.params.id]);
    if (!s.length) return res.status(404).json({ message: 'Student not found' });
    await db.query('DELETE FROM users WHERE id=?', [s[0].user_id]);
    res.json({ message: 'Student deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete student', error: err.message });
  }
};

const resetStudentPassword = async (req, res) => {
  try {
    const [s] = await db.query('SELECT s.user_id, s.roll_number FROM students s WHERE s.id=?', [req.params.id]);
    if (!s.length) return res.status(404).json({ message: 'Student not found' });
    const hashed = await bcrypt.hash(s[0].roll_number, 10);
    await db.query('UPDATE users SET password=? WHERE id=?', [hashed, s[0].user_id]);
    res.json({ message: `Password reset to roll number: ${s[0].roll_number}` });
  } catch (err) {
    res.status(500).json({ message: 'Failed to reset password', error: err.message });
  }
};

const bulkUploadStudents = async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'CSV file required' });
  const results = [];
  const errors = [];
  fs.createReadStream(req.file.path)
    .pipe(csv())
    .on('data', d => results.push(d))
    .on('end', async () => {
      for (const row of results) {
        const { name, email, roll_number, branch_id, year, semester, section } = row;
        if (!name || !email || !roll_number || !branch_id || !year || !semester || !section) {
          errors.push({ roll: roll_number || '?', error: 'Missing fields' }); continue;
        }
        try {
          const [ex] = await db.query('SELECT id FROM users WHERE email=?', [email]);
          if (ex.length > 0) { errors.push({ roll: roll_number, error: 'Email exists' }); continue; }
          const hashed = await bcrypt.hash(roll_number, 10);
          const [ur] = await db.query('INSERT INTO users (name,email,password,role) VALUES (?,?,?,?)',
            [name, email, hashed, 'student']);
          await db.query('INSERT INTO students (user_id,roll_number,branch_id,year,semester,section) VALUES (?,?,?,?,?,?)',
            [ur.insertId, roll_number, branch_id, year, semester, section]);
        } catch (e) {
          errors.push({ roll: roll_number, error: e.message });
        }
      }
      try { fs.unlinkSync(req.file.path); } catch (_) {}
      res.json({ uploaded: results.length - errors.length, total: results.length, errors });
    });
};

// ─── ASSIGNMENTS ─────────────────────────────────────────
const getAssignments = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT a.id, a.section, a.semester, a.academic_year,
             u.name AS teacher_name, t.employee_id,
             s.name AS subject_name, s.code AS subject_code,
             b.name AS branch_name, d.name AS department_name
      FROM assignments a
      JOIN teachers t ON a.teacher_id = t.id
      JOIN users u ON t.user_id = u.id
      JOIN subjects s ON a.subject_id = s.id
      JOIN branches b ON a.branch_id = b.id
      JOIN departments d ON b.department_id = d.id
      ORDER BY a.created_at DESC`);
    res.json(rows);
  } catch (err) {
    console.error('[ADMIN] getAssignments:', err.message);
    res.status(500).json({ message: 'Failed to get assignments', error: err.message });
  }
};

const createAssignment = async (req, res) => {
  const { teacher_id, subject_id, branch_id, section, semester, academic_year } = req.body;
  if (!teacher_id || !subject_id || !branch_id || !section || !semester || !academic_year)
    return res.status(400).json({ message: 'All fields are required' });
  try {
    const [r] = await db.query(
      'INSERT INTO assignments (teacher_id,subject_id,branch_id,section,semester,academic_year) VALUES (?,?,?,?,?,?)',
      [teacher_id, subject_id, branch_id, section, semester, academic_year]);
    res.status(201).json({ id: r.insertId, message: 'Assignment created' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'This assignment already exists' });
    res.status(500).json({ message: 'Failed to create assignment', error: err.message });
  }
};

const deleteAssignment = async (req, res) => {
  try {
    await db.query('DELETE FROM assignments WHERE id=?', [req.params.id]);
    res.json({ message: 'Assignment deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete assignment', error: err.message });
  }
};

// ─── FEEDBACK WINDOWS ────────────────────────────────────
const getFeedbackWindows = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT fw.*, u.name AS created_by_name
      FROM feedback_window fw JOIN users u ON fw.created_by = u.id
      ORDER BY fw.created_at DESC`);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Failed to get feedback windows', error: err.message });
  }
};

const createFeedbackWindow = async (req, res) => {
  const { title, start_date, end_date, semester, academic_year } = req.body;
  if (!title || !semester || !academic_year)
    return res.status(400).json({ message: 'Title, semester and academic year are required' });
  try {
    const [r] = await db.query(
      'INSERT INTO feedback_window (title,is_open,start_date,end_date,semester,academic_year,created_by) VALUES (?,0,?,?,?,?,?)',
      [title, start_date || null, end_date || null, semester, academic_year, req.user.id]);
    res.status(201).json({ id: r.insertId, message: 'Feedback window created' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create feedback window', error: err.message });
  }
};

const toggleFeedbackWindow = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT is_open FROM feedback_window WHERE id=?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Window not found' });
    const newStatus = rows[0].is_open ? 0 : 1;
    await db.query('UPDATE feedback_window SET is_open=? WHERE id=?', [newStatus, req.params.id]);
    res.json({ message: `Window ${newStatus ? 'opened' : 'closed'}`, is_open: newStatus });
  } catch (err) {
    res.status(500).json({ message: 'Failed to toggle window', error: err.message });
  }
};

// ─── REPORT ──────────────────────────────────────────────
const getAdminReport = async (req, res) => {
  try {
    const [[{ count: totalStudents }]] = await db.query('SELECT COUNT(*) AS count FROM students');
    const [[{ count: totalTeachers }]] = await db.query('SELECT COUNT(*) AS count FROM teachers');
    const [[{ count: totalFeedback }]] = await db.query('SELECT COUNT(*) AS count FROM feedback');
    const [[{ overall_avg }]] = await db.query(
      'SELECT AVG((q1+q2+q3+q4+q5+q6+q7+q8+q9+q10)/10) AS overall_avg FROM feedback');
    const [teacherRatings] = await db.query(`
      SELECT u.name AS teacher_name, t.employee_id, d.name AS department_name,
        AVG((f.q1+f.q2+f.q3+f.q4+f.q5+f.q6+f.q7+f.q8+f.q9+f.q10)/10) AS avg_rating,
        COUNT(f.id) AS response_count
      FROM feedback f
      JOIN assignments a ON f.assignment_id = a.id
      JOIN teachers t ON a.teacher_id = t.id
      JOIN users u ON t.user_id = u.id
      JOIN departments d ON t.department_id = d.id
      GROUP BY t.id ORDER BY avg_rating DESC`);
    res.json({
      totalStudents,
      totalTeachers,
      totalFeedback,
      overallAvg: overall_avg ? parseFloat(overall_avg).toFixed(2) : '0.00',
      teacherRatings
    });
  } catch (err) {
    console.error('[ADMIN] getAdminReport:', err.message);
    res.status(500).json({ message: 'Failed to load report', error: err.message });
  }
};

module.exports = {
  getDepartments, createDepartment, updateDepartment, deleteDepartment,
  getBranches, createBranch, updateBranch, deleteBranch,
  getSubjects, createSubject, updateSubject, deleteSubject,
  getTeachers, createTeacher, updateTeacher, deleteTeacher,
  getAllStudents, createStudent, updateStudent, deleteStudent, resetStudentPassword, bulkUploadStudents,
  getAssignments, createAssignment, deleteAssignment,
  getFeedbackWindows, createFeedbackWindow, toggleFeedbackWindow,
  getAdminReport
};

// ─── HOD MANAGEMENT ─────────────────────────────────────────
const getAllHODs = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT u.id, u.name, u.email, u.is_active, u.department_id,
             d.name AS department_name
      FROM users u
      LEFT JOIN departments d ON u.department_id = d.id
      WHERE u.role = 'hod'
      ORDER BY u.name`);
    res.json(rows);
  } catch (err) {
    console.error('[ADMIN] getAllHODs:', err.message);
    res.status(500).json({ message: 'Failed to get HODs', error: err.message });
  }
};

const createHOD = async (req, res) => {
  const { name, email, password, department_id } = req.body;
  if (!name || !email || !password || !department_id)
    return res.status(400).json({ message: 'Name, email, password and department are required' });
  try {
    const [ex] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (ex.length > 0) return res.status(409).json({ message: 'Email already registered' });
    const hashed = await bcrypt.hash(password, 10);
    await db.query(
      'INSERT INTO users (name, email, password, role, department_id) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashed, 'hod', department_id]
    );
    res.status(201).json({ message: 'HOD created successfully' });
  } catch (err) {
    console.error('[ADMIN] createHOD:', err.message);
    res.status(500).json({ message: 'Failed to create HOD', error: err.message });
  }
};

const updateHOD = async (req, res) => {
  const { name, department_id } = req.body;
  try {
    await db.query(
      'UPDATE users SET name = ?, department_id = ? WHERE id = ? AND role = ?',
      [name, department_id, req.params.id, 'hod']
    );
    res.json({ message: 'HOD updated' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update HOD', error: err.message });
  }
};

const deleteHOD = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id FROM users WHERE id = ? AND role = ?', [req.params.id, 'hod']);
    if (!rows.length) return res.status(404).json({ message: 'HOD not found' });
    await db.query('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ message: 'HOD deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete HOD', error: err.message });
  }
};

module.exports.getAllHODs = getAllHODs;
module.exports.createHOD = createHOD;
module.exports.updateHOD = updateHOD;
module.exports.deleteHOD = deleteHOD;
