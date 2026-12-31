'use strict';

const request = require('supertest');
const { createApp } = require('../src/app');
const { openDatabase } = require('../src/db/database');

const DEPARTMENTS = [['Engineering', 9000], ['Finance', 3000], ['Legal', 1000]];

// name, email, department, salary, status, hired on
const EMPLOYEES = [
  ['Asha Rao', 'asha@example.com', 1, 3000, 'active', '2021-04-01'],
  ['Dev Patel', 'dev@example.com', 1, 2000, 'active', '2022-09-15'],
  ['Lena Koch', 'lena@example.com', 2, 1500, 'on_leave', '2020-01-10'],
  ['Omar Aziz', 'omar@example.com', 2, null, 'active', '2025-02-01'],
  ['Priya Nair', 'priya@example.com', null, 1200, 'active', '2025-03-01'],
  ['Tom Rao', 'tom@example.com', 1, 5000, 'left', '2019-06-01'],
];

function insertRows(db, departments, employees) {
  const department = db.prepare('INSERT INTO departments (name, budget) VALUES (?, ?)');
  const employee = db.prepare(
    'INSERT INTO employees (name, email, department_id, salary, status, hired_on) VALUES (?, ?, ?, ?, ?, ?)',
  );
  departments.forEach((row) => department.run(row));
  employees.forEach((row) => employee.run(row));
}

function setup({ departments = DEPARTMENTS, employees = EMPLOYEES } = {}) {
  const db = openDatabase(':memory:');
  insertRows(db, departments, employees);
  return { db, api: request(createApp({ db })) };
}

const names = (response) => response.body.data.map((row) => row.name);

module.exports = { setup, names };
