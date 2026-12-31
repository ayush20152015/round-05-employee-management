'use strict';

const Database = require('better-sqlite3');

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS departments (
    id     INTEGER PRIMARY KEY,
    name   TEXT NOT NULL UNIQUE COLLATE NOCASE,
    budget INTEGER NOT NULL CHECK (budget >= 0)
  );

  CREATE TABLE IF NOT EXISTS employees (
    id            INTEGER PRIMARY KEY,
    name          TEXT NOT NULL,
    email         TEXT NOT NULL,
    department_id INTEGER REFERENCES departments (id),
    salary        INTEGER CHECK (salary >= 0),
    status        TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'on_leave', 'left')),
    hired_on      TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS employees_by_department ON employees (department_id);
`;

/** Opens the database and creates missing tables. Use ':memory:' for a temporary one. */
function openDatabase(file = ':memory:') {
  const db = new Database(file);
  db.pragma('foreign_keys = ON');
  db.exec(SCHEMA);
  return db;
}

module.exports = { openDatabase };
