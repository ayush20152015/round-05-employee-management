'use strict';

class DepartmentRepository {
  constructor(db) {
    this.db = db;
  }

  findAll() {
    return this.db.prepare('SELECT id, name, budget FROM departments ORDER BY name').all();
  }

  findById(id) {
    return this.db.prepare('SELECT id, name, budget FROM departments WHERE id = ?').get(id);
  }

  findByName(name) {
    return this.db.prepare('SELECT id, name, budget FROM departments WHERE name = ?').get(name);
  }

  insert({ name, budget }) {
    const { lastInsertRowid } = this.db.prepare('INSERT INTO departments (name, budget) VALUES (?, ?)').run(name, budget);
    return this.findById(lastInsertRowid);
  }

  remove(id) {
    this.db.prepare('DELETE FROM departments WHERE id = ?').run(id);
  }
}

module.exports = DepartmentRepository;
