const db = require('../config/db');

const AssignmentModel = {
  findAll: () =>
    db.query(`
      SELECT a.*, u.name AS teacher_name, s.name AS subject_name, s.code AS subject_code,
             b.name AS branch_name, d.name AS department_name
      FROM assignments a
      JOIN teachers t ON a.teacher_id = t.id
      JOIN users u ON t.user_id = u.id
      JOIN subjects s ON a.subject_id = s.id
      JOIN branches b ON a.branch_id = b.id
      JOIN departments d ON b.department_id = d.id
      ORDER BY a.created_at DESC
    `),

  findById: (id) =>
    db.query('SELECT * FROM assignments WHERE id = ?', [id]),

  findByTeacher: (teacherId) =>
    db.query('SELECT * FROM assignments WHERE teacher_id = ?', [teacherId]),

  findBySection: (branchId, section, semester) =>
    db.query(
      'SELECT * FROM assignments WHERE branch_id = ? AND section = ? AND semester = ?',
      [branchId, section, semester]
    ),

  create: (teacherId, subjectId, branchId, section, semester, academicYear) =>
    db.query(
      'INSERT INTO assignments (teacher_id, subject_id, branch_id, section, semester, academic_year) VALUES (?, ?, ?, ?, ?, ?)',
      [teacherId, subjectId, branchId, section, semester, academicYear]
    ),

  delete: (id) =>
    db.query('DELETE FROM assignments WHERE id = ?', [id])
};

module.exports = AssignmentModel;
