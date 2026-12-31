'use strict';

const { conflict, notFound } = require('../utils/errors');
const { validateDepartment } = require('../utils/validators');

class DepartmentService {
  constructor(departmentRepository, employeeRepository) {
    this.departments = departmentRepository;
    this.employees = employeeRepository;
  }

  list() {
    return this.departments.findAll();
  }

  get(id) {
    const department = this.departments.findById(id);
    if (!department) throw notFound(`Department ${id} does not exist`);
    return department;
  }

  create(input) {
    const department = validateDepartment(input);
    if (this.departments.findByName(department.name)) throw conflict(`Department ${department.name} already exists`);
    return this.departments.insert(department);
  }

  remove(id) {
    this.get(id);
    this.departments.remove(id);
  }
}

module.exports = DepartmentService;
