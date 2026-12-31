'use strict';

const { parseEmployeeQuery, validateEmployee } = require('../../src/utils/validators');

describe('validateEmployee', () => {
  const valid = { name: 'Asha Rao', email: 'asha@example.com', hiredOn: '2021-04-01' };

  test('fills in defaults for a new employee', () => {
    expect(validateEmployee(valid)).toEqual({ ...valid, departmentId: null, salary: null, status: 'active' });
  });

  test('rejects a negative salary', () => {
    expect(() => validateEmployee({ ...valid, salary: -1 })).toThrow(/salary/);
  });
});

describe('parseEmployeeQuery', () => {
  test('has defaults', () => {
    expect(parseEmployeeQuery({})).toMatchObject({ sort: 'name', descending: false, page: 1, limit: 20 });
  });

  test('rejects an unknown sort field', () => {
    expect(() => parseEmployeeQuery({ sort: 'password' })).toThrow(/sort/);
  });
});
