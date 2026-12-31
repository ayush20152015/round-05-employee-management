'use strict';

/** Fills an empty database with a few rows for local use. */
function loadSampleData(db) {
  if (db.prepare('SELECT COUNT(*) AS count FROM departments').get().count > 0) return;
  const department = db.prepare('INSERT INTO departments (name, budget) VALUES (?, ?)');
  const employee = db.prepare(
    'INSERT INTO employees (name, email, department_id, salary, status, hired_on) VALUES (?, ?, ?, ?, ?, ?)',
  );
  [['Engineering', 9000000], ['Finance', 3000000], ['Legal', 1000000]].forEach((row) => department.run(row));
  [
    ['Asha Rao', 'asha@example.com', 1, 2400000, 'active', '2021-04-01'],
    ['Dev Patel', 'dev@example.com', 1, 1800000, 'active', '2022-09-15'],
    ['Lena Koch', 'lena@example.com', 2, 1500000, 'on_leave', '2020-01-10'],
    ['Omar Aziz', 'omar@example.com', 2, null, 'active', '2025-02-01'],
    ['Priya Nair', 'priya@example.com', null, 1200000, 'active', '2025-03-01'],
  ].forEach((row) => employee.run(row));
}

module.exports = { loadSampleData };
