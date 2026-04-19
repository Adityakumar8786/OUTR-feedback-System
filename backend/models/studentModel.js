const db = require('../config/db');

const StudentModel = {
  findByUserId: (userId) =>
    db.query(`
      SELECT s.*, u.name, u.email, b.name AS branch_name, b.code AS branch_code,
             d.name AS department_name
      FROM students s
      JOIN users u ON s.user_id = u.id
      JOIN branches b ON s.branch_id = b.id
      JOIN departments d ON b.department_id = d.id
      WHERE s.user_id = ?
    `, [userId]),

  findById: (id) =>
    db.query('SELECT * FROM students WHERE id = ?', [id]),

  findByRollNumber: (rollNumber) =>
    db.query('SELECT * FROM students WHERE roll_number = ?', [rollNumber]),

  findAll: () =>
    db.query(`
      SELECT s.*, u.name, u.email, u.is_active, b.name AS branch_name
      FROM students s
      JOIN users u ON s.user_id = u.id
      JOIN branches b ON s.branch_id = b.id
      ORDER BY u.name
    `),

  create: (userId, rollNumber, branchId, year, semester, section) =>
    db.query(
      'INSERT INTO students (user_id, roll_number, branch_id, year, semester, section) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, rollNumber, branchId, year, semester, section]
    ),

  update: (id, branchId, year, semester, section) =>
    db.query(
      'UPDATE students SET branch_id = ?, year = ?, semester = ?, section = ? WHERE id = ?',
      [branchId, year, semester, section, id]
    ),

  getAssignments: (branchId, section, semester) =>
    db.query(`
      SELECT a.*, s.name AS subject_name, s.code AS subject_code, s.credits,
             u.name AS teacher_name, t.designation
      FROM assignments a
      JOIN subjects s ON a.subject_id = s.id
      JOIN teachers t ON a.teacher_id = t.id
      JOIN users u ON t.user_id = u.id
      WHERE a.branch_id = ? AND a.section = ? AND a.semester = ?
    `, [branchId, section, semester])
};

module.exports = StudentModel;
