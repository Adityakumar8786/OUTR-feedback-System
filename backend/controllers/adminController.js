const bcrypt = require('bcryptjs');
const db = require('../config/db');
const csv = require('csv-parser');
const fs = require('fs');

const getDepartments = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM departments ORDER BY name');
    res.json(rows);
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

const createDepartment = async (req, res) => {
  const { name, code } = req.body;
  if (!name || !code) return res.status(400).json({ message: 'Name and code required' });
  try {
    const [result] = await db.query('INSERT INTO departments (name, code) VALUES (?, ?)', [name, code.toUpperCase()]);
    res.status(201).json({ id: result.insertId, name, code: code.toUpperCase() });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Department already exists' });
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const updateDepartment = async (req, res) => {
  const { id } = req.params;
  const { name, code } = req.body;
  try {
    await db.query('UPDATE departments SET name = ?, code = ? WHERE id = ?', [name, code.toUpperCase(), id]);
    res.json({ message: 'Department updated' });
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

const deleteDepartment = async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM departments WHERE id = ?', [id]);
    res.json({ message: 'Department deleted' });
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

const getBranches = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT b.*, d.name as department_name FROM branches b
      JOIN departments d ON b.department_id = d.id ORDER BY b.name
    `);
    res.json(rows);
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

const createBranch = async (req, res) => {
  const { name, code, department_id } = req.body;
  if (!name || !code || !department_id) return res.status(400).json({ message: 'All fields required' });
  try {
    const [result] = await db.query('INSERT INTO branches (name, code, department_id) VALUES (?, ?, ?)', [name, code.toUpperCase(), department_id]);
    res.status(201).json({ id: result.insertId, name, code, department_id });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Branch already exists' });
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const updateBranch = async (req, res) => {
  const { id } = req.params;
  const { name, code, department_id } = req.body;
  try {
    await db.query('UPDATE branches SET name = ?, code = ?, department_id = ? WHERE id = ?', [name, code, department_id, id]);
    res.json({ message: 'Branch updated' });
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

const deleteBranch = async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM branches WHERE id = ?', [id]);
    res.json({ message: 'Branch deleted' });
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

const getSubjects = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT s.*, d.name as department_name FROM subjects s
      JOIN departments d ON s.department_id = d.id ORDER BY s.name
    `);
    res.json(rows);
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

const createSubject = async (req, res) => {
  const { name, code, department_id, semester, credits } = req.body;
  if (!name || !code || !department_id || !semester) return res.status(400).json({ message: 'Required fields missing' });
  try {
    const [result] = await db.query(
      'INSERT INTO subjects (name, code, department_id, semester, credits) VALUES (?, ?, ?, ?, ?)',
      [name, code.toUpperCase(), department_id, semester, credits || 3]
    );
    res.status(201).json({ id: result.insertId, name, code, department_id, semester, credits });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Subject code already exists' });
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const updateSubject = async (req, res) => {
  const { id } = req.params;
  const { name, code, department_id, semester, credits } = req.body;
  try {
    await db.query('UPDATE subjects SET name=?,code=?,department_id=?,semester=?,credits=? WHERE id=?', [name, code, department_id, semester, credits, id]);
    res.json({ message: 'Subject updated' });
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

const deleteSubject = async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM subjects WHERE id = ?', [id]);
    res.json({ message: 'Subject deleted' });
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

const getTeachers = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT t.*, u.name, u.email, u.is_active, d.name as department_name
      FROM teachers t JOIN users u ON t.user_id=u.id JOIN departments d ON t.department_id=d.id ORDER BY u.name
    `);
    res.json(rows);
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

const createTeacher = async (req, res) => {
  const { name, email, password, employee_id, department_id, designation } = req.body;
  if (!name || !email || !password || !employee_id || !department_id) return res.status(400).json({ message: 'Required fields missing' });
  try {
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) return res.status(409).json({ message: 'Email already exists' });
    const hashed = await bcrypt.hash(password, 10);
    const [userResult] = await db.query('INSERT INTO users (name,email,password,role,department_id) VALUES (?,?,?,?,?)', [name, email, hashed, 'teacher', department_id]);
    await db.query('INSERT INTO teachers (user_id,employee_id,department_id,designation) VALUES (?,?,?,?)', [userResult.insertId, employee_id, department_id, designation || null]);
    res.status(201).json({ message: 'Teacher created successfully' });
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

const updateTeacher = async (req, res) => {
  const { id } = req.params;
  const { name, employee_id, department_id, designation } = req.body;
  try {
    const [teacher] = await db.query('SELECT user_id FROM teachers WHERE id = ?', [id]);
    if (teacher.length === 0) return res.status(404).json({ message: 'Teacher not found' });
    await db.query('UPDATE users SET name=?,department_id=? WHERE id=?', [name, department_id, teacher[0].user_id]);
    await db.query('UPDATE teachers SET employee_id=?,department_id=?,designation=? WHERE id=?', [employee_id, department_id, designation, id]);
    res.json({ message: 'Teacher updated' });
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

const deleteTeacher = async (req, res) => {
  const { id } = req.params;
  try {
    const [teacher] = await db.query('SELECT user_id FROM teachers WHERE id = ?', [id]);
    if (teacher.length === 0) return res.status(404).json({ message: 'Teacher not found' });
    await db.query('DELETE FROM users WHERE id = ?', [teacher[0].user_id]);
    res.json({ message: 'Teacher deleted' });
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

const getAssignments = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT a.*, u.name as teacher_name, s.name as subject_name, s.code as subject_code,
             b.name as branch_name, d.name as department_name
      FROM assignments a
      JOIN teachers t ON a.teacher_id=t.id JOIN users u ON t.user_id=u.id
      JOIN subjects s ON a.subject_id=s.id JOIN branches b ON a.branch_id=b.id
      JOIN departments d ON b.department_id=d.id ORDER BY a.created_at DESC
    `);
    res.json(rows);
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

const createAssignment = async (req, res) => {
  const { teacher_id, subject_id, branch_id, section, semester, academic_year } = req.body;
  if (!teacher_id || !subject_id || !branch_id || !section || !semester || !academic_year) return res.status(400).json({ message: 'All fields required' });
  try {
    const [result] = await db.query(
      'INSERT INTO assignments (teacher_id,subject_id,branch_id,section,semester,academic_year) VALUES (?,?,?,?,?,?)',
      [teacher_id, subject_id, branch_id, section, semester, academic_year]
    );
    res.status(201).json({ id: result.insertId, message: 'Assignment created' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Assignment already exists' });
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const deleteAssignment = async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM assignments WHERE id = ?', [id]);
    res.json({ message: 'Assignment deleted' });
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

const getFeedbackWindows = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT fw.*, u.name as created_by_name FROM feedback_window fw JOIN users u ON fw.created_by=u.id ORDER BY fw.created_at DESC');
    res.json(rows);
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

const createFeedbackWindow = async (req, res) => {
  const { title, start_date, end_date, semester, academic_year } = req.body;
  if (!title || !semester || !academic_year) return res.status(400).json({ message: 'Required fields missing' });
  try {
    const [result] = await db.query(
      'INSERT INTO feedback_window (title,is_open,start_date,end_date,semester,academic_year,created_by) VALUES (?,0,?,?,?,?,?)',
      [title, start_date || null, end_date || null, semester, academic_year, req.user.id]
    );
    res.status(201).json({ id: result.insertId, message: 'Feedback window created' });
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

const toggleFeedbackWindow = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await db.query('SELECT is_open FROM feedback_window WHERE id = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Window not found' });
    const newStatus = rows[0].is_open ? 0 : 1;
    await db.query('UPDATE feedback_window SET is_open=? WHERE id=?', [newStatus, id]);
    res.json({ message: `Window ${newStatus ? 'opened' : 'closed'}`, is_open: newStatus });
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

const getAdminReport = async (req, res) => {
  try {
    const [totalStudents] = await db.query('SELECT COUNT(*) as count FROM students');
    const [totalTeachers] = await db.query('SELECT COUNT(*) as count FROM teachers');
    const [totalFeedback] = await db.query('SELECT COUNT(*) as count FROM feedback');
    const [avgRatings] = await db.query('SELECT AVG((q1+q2+q3+q4+q5+q6+q7+q8+q9+q10)/10) as overall_avg FROM feedback');
    const [teacherRatings] = await db.query(`
      SELECT u.name as teacher_name, t.employee_id,
        AVG((f.q1+f.q2+f.q3+f.q4+f.q5+f.q6+f.q7+f.q8+f.q9+f.q10)/10) as avg_rating,
        COUNT(f.id) as response_count, d.name as department_name
      FROM feedback f JOIN assignments a ON f.assignment_id=a.id
      JOIN teachers t ON a.teacher_id=t.id JOIN users u ON t.user_id=u.id
      JOIN departments d ON t.department_id=d.id GROUP BY t.id ORDER BY avg_rating DESC
    `);
    res.json({
      totalStudents: totalStudents[0].count,
      totalTeachers: totalTeachers[0].count,
      totalFeedback: totalFeedback[0].count,
      overallAvg: avgRatings[0].overall_avg ? parseFloat(avgRatings[0].overall_avg).toFixed(2) : 0,
      teacherRatings
    });
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

/* ── STUDENT MANAGEMENT (Admin only) ── */
const getAllStudents = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT s.*, u.name, u.email, u.is_active, b.name as branch_name
      FROM students s JOIN users u ON s.user_id=u.id JOIN branches b ON s.branch_id=b.id ORDER BY u.name
    `);
    res.json(rows);
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

const createStudent = async (req, res) => {
  const { name, email, password, roll_number, branch_id, year, semester, section } = req.body;
  if (!name || !email || !roll_number || !branch_id || !year || !semester || !section) {
    return res.status(400).json({ message: 'All fields are required' });
  }
  try {
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) return res.status(409).json({ message: 'Email already registered' });
    const [existingRoll] = await db.query('SELECT id FROM students WHERE roll_number = ?', [roll_number]);
    if (existingRoll.length > 0) return res.status(409).json({ message: 'Roll number already exists' });
    // Default password = roll_number if not provided
    const finalPassword = password || roll_number;
    const hashed = await bcrypt.hash(finalPassword, 10);
    const [userResult] = await db.query('INSERT INTO users (name,email,password,role) VALUES (?,?,?,?)', [name, email, hashed, 'student']);
    await db.query('INSERT INTO students (user_id,roll_number,branch_id,year,semester,section) VALUES (?,?,?,?,?,?)', [userResult.insertId, roll_number, branch_id, year, semester, section]);
    res.status(201).json({ message: 'Student created successfully', defaultPassword: finalPassword });
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

const updateStudent = async (req, res) => {
  const { id } = req.params;
  const { name, branch_id, year, semester, section } = req.body;
  try {
    const [student] = await db.query('SELECT user_id FROM students WHERE id = ?', [id]);
    if (student.length === 0) return res.status(404).json({ message: 'Student not found' });
    await db.query('UPDATE users SET name=? WHERE id=?', [name, student[0].user_id]);
    await db.query('UPDATE students SET branch_id=?,year=?,semester=?,section=? WHERE id=?', [branch_id, year, semester, section, id]);
    res.json({ message: 'Student updated' });
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

const deleteStudent = async (req, res) => {
  const { id } = req.params;
  try {
    const [student] = await db.query('SELECT user_id FROM students WHERE id = ?', [id]);
    if (student.length === 0) return res.status(404).json({ message: 'Student not found' });
    await db.query('DELETE FROM users WHERE id = ?', [student[0].user_id]);
    res.json({ message: 'Student deleted' });
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

const resetStudentPassword = async (req, res) => {
  const { id } = req.params;
  try {
    const [student] = await db.query('SELECT s.user_id, s.roll_number FROM students s WHERE s.id = ?', [id]);
    if (student.length === 0) return res.status(404).json({ message: 'Student not found' });
    const hashed = await bcrypt.hash(student[0].roll_number, 10);
    await db.query('UPDATE users SET password=? WHERE id=?', [hashed, student[0].user_id]);
    res.json({ message: `Password reset to roll number: ${student[0].roll_number}` });
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

const bulkUploadStudents = async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'CSV file required' });
  const results = [];
  const errors = [];
  fs.createReadStream(req.file.path)
    .pipe(csv())
    .on('data', (data) => results.push(data))
    .on('end', async () => {
      for (const row of results) {
        try {
          const { name, email, roll_number, branch_id, year, semester, section } = row;
          if (!name || !email || !roll_number || !branch_id || !year || !semester || !section) {
            errors.push({ roll: roll_number || '?', error: 'Missing fields' }); continue;
          }
          const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
          if (existing.length > 0) { errors.push({ roll: roll_number, error: 'Email exists' }); continue; }
          const hashed = await bcrypt.hash(roll_number, 10);
          const [ur] = await db.query('INSERT INTO users (name,email,password,role) VALUES (?,?,?,?)', [name, email, hashed, 'student']);
          await db.query('INSERT INTO students (user_id,roll_number,branch_id,year,semester,section) VALUES (?,?,?,?,?,?)', [ur.insertId, roll_number, branch_id, year, semester, section]);
        } catch (err) { errors.push({ roll: row.roll_number, error: err.message }); }
      }
      fs.unlinkSync(req.file.path);
      res.json({ uploaded: results.length - errors.length, errors });
    });
};

module.exports = {
  getDepartments, createDepartment, updateDepartment, deleteDepartment,
  getBranches, createBranch, updateBranch, deleteBranch,
  getSubjects, createSubject, updateSubject, deleteSubject,
  getTeachers, createTeacher, updateTeacher, deleteTeacher,
  getAssignments, createAssignment, deleteAssignment,
  getFeedbackWindows, createFeedbackWindow, toggleFeedbackWindow,
  getAdminReport,
  getAllStudents, createStudent, updateStudent, deleteStudent, resetStudentPassword, bulkUploadStudents
};
