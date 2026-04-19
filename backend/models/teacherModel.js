const db = require('../config/db');

const TeacherModel = {
  findByUserId: (userId) =>
    db.query(`
      SELECT t.*, u.name, u.email, d.name AS department_name
      FROM teachers t
      JOIN users u ON t.user_id = u.id
      JOIN departments d ON t.department_id = d.id
      WHERE t.user_id = ?
    `, [userId]),

  findById: (id) =>
    db.query('SELECT * FROM teachers WHERE id = ?', [id]),

  findAll: () =>
    db.query(`
      SELECT t.*, u.name, u.email, u.is_active, d.name AS department_name
      FROM teachers t
      JOIN users u ON t.user_id = u.id
      JOIN departments d ON t.department_id = d.id
      ORDER BY u.name
    `),

  findByDepartment: (departmentId) =>
    db.query(`
      SELECT t.*, u.name, u.email, d.name AS department_name
      FROM teachers t
      JOIN users u ON t.user_id = u.id
      JOIN departments d ON t.department_id = d.id
      WHERE t.department_id = ?
      ORDER BY u.name
    `, [departmentId]),

  create: (userId, employeeId, departmentId, designation) =>
    db.query(
      'INSERT INTO teachers (user_id, employee_id, department_id, designation) VALUES (?, ?, ?, ?)',
      [userId, employeeId, departmentId, designation || null]
    ),

  update: (id, employeeId, departmentId, designation) =>
    db.query(
      'UPDATE teachers SET employee_id = ?, department_id = ?, designation = ? WHERE id = ?',
      [employeeId, departmentId, designation, id]
    ),

  getAssignments: (teacherId) =>
    db.query(`
      SELECT a.*, s.name AS subject_name, s.code AS subject_code,
             b.name AS branch_name, b.code AS branch_code
      FROM assignments a
      JOIN subjects s ON a.subject_id = s.id
      JOIN branches b ON a.branch_id = b.id
      WHERE a.teacher_id = ?
      ORDER BY a.academic_year DESC, a.semester DESC
    `, [teacherId]),

  getOverallStats: (teacherId) =>
    db.query(`
      SELECT
        COUNT(DISTINCT f.id) AS total_responses,
        COUNT(DISTINCT a.id) AS total_subjects,
        AVG((f.q1+f.q2+f.q3+f.q4+f.q5+f.q6+f.q7+f.q8+f.q9+f.q10)/10) AS overall_avg
      FROM assignments a
      LEFT JOIN feedback f ON f.assignment_id = a.id
      WHERE a.teacher_id = ?
    `, [teacherId])
};

module.exports = TeacherModel;
