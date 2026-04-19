const db = require('../config/db');

const DepartmentModel = {
  findAll: () =>
    db.query('SELECT * FROM departments ORDER BY name'),

  findById: (id) =>
    db.query('SELECT * FROM departments WHERE id = ?', [id]),

  findByCode: (code) =>
    db.query('SELECT * FROM departments WHERE code = ?', [code]),

  create: (name, code) =>
    db.query('INSERT INTO departments (name, code) VALUES (?, ?)', [name, code.toUpperCase()]),

  update: (id, name, code) =>
    db.query('UPDATE departments SET name = ?, code = ? WHERE id = ?', [name, code.toUpperCase(), id]),

  delete: (id) =>
    db.query('DELETE FROM departments WHERE id = ?', [id])
};

module.exports = DepartmentModel;
