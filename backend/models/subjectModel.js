const db = require('../config/db');

const SubjectModel = {
  findAll: () =>
    db.query(`
      SELECT s.*, d.name AS department_name
      FROM subjects s
      JOIN departments d ON s.department_id = d.id
      ORDER BY s.name
    `),

  findById: (id) =>
    db.query('SELECT * FROM subjects WHERE id = ?', [id]),

  findByDepartment: (departmentId) =>
    db.query('SELECT * FROM subjects WHERE department_id = ? ORDER BY semester, name', [departmentId]),

  findBySemester: (departmentId, semester) =>
    db.query(
      'SELECT * FROM subjects WHERE department_id = ? AND semester = ? ORDER BY name',
      [departmentId, semester]
    ),

  create: (name, code, departmentId, semester, credits) =>
    db.query(
      'INSERT INTO subjects (name, code, department_id, semester, credits) VALUES (?, ?, ?, ?, ?)',
      [name, code.toUpperCase(), departmentId, semester, credits || 3]
    ),

  update: (id, name, code, departmentId, semester, credits) =>
    db.query(
      'UPDATE subjects SET name = ?, code = ?, department_id = ?, semester = ?, credits = ? WHERE id = ?',
      [name, code, departmentId, semester, credits, id]
    ),

  delete: (id) =>
    db.query('DELETE FROM subjects WHERE id = ?', [id])
};

module.exports = SubjectModel;
