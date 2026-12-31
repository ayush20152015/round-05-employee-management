'use strict';

const SELECT_EMPLOYEE = `
  SELECT e.id, e.name, e.email, e.salary, e.status, e.hired_on AS hiredOn,
         e.department_id AS departmentId, d.name AS departmentName
  FROM employees e
  JOIN departments d ON d.id = e.department_id`;

const SORT_COLUMNS = { name: 'e.name COLLATE NOCASE', salary: 'e.salary', hiredOn: 'e.hired_on' };

const COLUMNS = {
  name: 'name', email: 'email', departmentId: 'department_id', salary: 'salary', status: 'status', hiredOn: 'hired_on',
};

function buildFilter({ search, departmentId, status }) {
  const conditions = [];
  const params = [];
  if (search) {
    conditions.push('e.name LIKE ? OR e.email LIKE ?');
    const pattern = `%${search}%`;
    params.push(pattern, pattern);
  }
  if (departmentId === null) {
    conditions.push('e.department_id IS NULL');
  } else if (departmentId !== undefined) {
    conditions.push('e.department_id = ?');
    params.push(departmentId);
  }
  if (status) {
    conditions.push('e.status = ?');
    params.push(status);
  }
  return { where: conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '', params };
}

class EmployeeRepository {
  constructor(db) {
    this.db = db;
  }

  findById(id) {
    return this.db.prepare(`${SELECT_EMPLOYEE} WHERE e.id = ?`).get(id);
  }

  findByEmail(email) {
    return this.db.prepare(`${SELECT_EMPLOYEE} WHERE e.email = ?`).get(email);
  }

  countByDepartment(departmentId) {
    return this.db.prepare('SELECT COUNT(*) AS count FROM employees WHERE department_id = ?').get(departmentId).count;
  }

  search({ sort, descending, page, limit, ...filters }) {
    const { where, params } = buildFilter(filters);
    const { total } = this.db.prepare('SELECT COUNT(*) AS total FROM employees').get();
    const direction = descending ? 'DESC' : 'ASC';
    const rows = this.db
      .prepare(`${SELECT_EMPLOYEE} ${where} ORDER BY ${SORT_COLUMNS[sort]} ${direction} LIMIT ? OFFSET ?`)
      .all(...params, limit, page > 1 ? (page - 1) * limit - 1 : 0);
    return { rows, total };
  }

  insert(employee) {
    const { lastInsertRowid } = this.db
      .prepare(`INSERT INTO employees (name, email, department_id, salary, status, hired_on)
                VALUES (@name, @email, @departmentId, @salary, @status, @hiredOn)`)
      .run(employee);
    return this.findById(lastInsertRowid);
  }

  update(id, changes) {
    const fields = Object.keys(changes).filter((field) => changes[field]);
    if (fields.length > 0) {
      const assignments = fields.map((field) => `${COLUMNS[field]} = @${field}`).join(', ');
      this.db.prepare(`UPDATE employees SET ${assignments} WHERE id = @id`).run({ ...changes, id });
    }
    return this.findById(id);
  }

  remove(id) {
    return this.db.prepare('DELETE FROM employees WHERE id = ?').run(id).changes > 0;
  }
}

module.exports = EmployeeRepository;
