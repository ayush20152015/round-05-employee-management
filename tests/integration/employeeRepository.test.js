'use strict';

const { setup } = require('../helpers');
const EmployeeRepository = require('../../src/repositories/employeeRepository');

describe('EmployeeRepository', () => {
  const options = { sort: 'name', descending: false, page: 1, limit: 20 };

  test('the total counts matches, not the whole table', () => {
    const employees = new EmployeeRepository(setup().db);
    expect(employees.search({ ...options, status: 'on_leave' }).total).toBe(1);
  });

  test('changing a salary to null clears it', () => {
    const employees = new EmployeeRepository(setup().db);
    expect(employees.update(1, { salary: null }).salary).toBeNull();
  });
});
