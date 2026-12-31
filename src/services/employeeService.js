'use strict';

const { conflict, notFound } = require('../utils/errors');
const { validateEmployee } = require('../utils/validators');

class EmployeeService {
  constructor(employeeRepository, departmentRepository) {
    this.employees = employeeRepository;
    this.departments = departmentRepository;
  }

  /** Checks the rules that involve other rows. `id` is the employee being changed, if any. */
  checkReferences({ email, departmentId }, id) {
    if (departmentId && !this.departments.findById(departmentId)) {
      throw notFound(`Department ${departmentId} does not exist`);
    }
    const sameEmail = email && this.employees.findByEmail(email);
    if (sameEmail && id === undefined) throw conflict(`${email} already belongs to another employee`);
  }

  list({ page, limit, ...filters }) {
    const { rows, total } = this.employees.search({ page, limit, ...filters });
    return { data: rows, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }

  get(id) {
    const employee = this.employees.findById(id);
    if (!employee) throw notFound(`Employee ${id} does not exist`);
    return employee;
  }

  create(input) {
    const employee = validateEmployee(input);
    this.checkReferences(employee);
    return this.employees.insert(employee);
  }

  update(id, input) {
    const { id: existingId } = this.get(id);
    const changes = validateEmployee(input, { partial: true });
    this.checkReferences(changes, existingId);
    return this.employees.update(existingId, changes);
  }

  remove(id) {
    if (!this.employees.remove(id)) throw notFound(`Employee ${id} does not exist`);
  }
}

module.exports = EmployeeService;
