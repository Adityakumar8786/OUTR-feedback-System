const db = require('../config/db');

const BranchModel = {
  findAll: () =>
    db.query(`
      SELECT b.*, d.name AS department_name
      FROM branches b
      JOIN departments d ON b.department_id = d.id
      ORDER BY b.name
    `),

  findById: (id) =>
    db.query('SELECT * FROM branches WHERE id = ?', [id]),

  findByDepartment: (departmentId) =>
    db.query('SELECT * FROM branches WHERE department_id = ? ORDER BY name', [departmentId]),

  create: (name, code, departmentId) =>
    db.query(
      'INSERT INTO branches (name, code, department_id) VALUES (?, ?, ?)',
      [name, code.toUpperCase(), departmentId]
    ),

  update: (id, name, code, departmentId) =>
    db.query(
      'UPDATE branches SET name = ?, code = ?, department_id = ? WHERE id = ?',
      [name, code, departmentId, id]
    ),

  delete: (id) =>
    db.query('DELETE FROM branches WHERE id = ?', [id])
};

module.exports = BranchModel;
