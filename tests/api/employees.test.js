'use strict';

const { setup, names } = require('../helpers');

describe('GET /api/employees', () => {
  test('lists everybody by name, with or without a department', async () => {
    const response = await setup().api.get('/api/employees');
    expect(names(response)).toEqual(['Asha Rao', 'Dev Patel', 'Lena Koch', 'Omar Aziz', 'Priya Nair', 'Tom Rao']);
    expect(response.body.data[4]).toMatchObject({ departmentId: null, departmentName: null });
  });

  test('filters by department', async () => {
    expect(names(await setup().api.get('/api/employees?departmentId=2'))).toEqual(['Lena Koch', 'Omar Aziz']);
  });

  test('search looks at names and emails', async () => {
    expect(names(await setup().api.get('/api/employees?search=RAO'))).toEqual(['Asha Rao', 'Tom Rao']);
    expect(names(await setup().api.get('/api/employees?search=lena@'))).toEqual(['Lena Koch']);
  });

  test('search can be combined with a status', async () => {
    expect(names(await setup().api.get('/api/employees?search=rao&status=active'))).toEqual(['Asha Rao']);
  });

  test('filters by salary range, including both ends', async () => {
    expect(names(await setup().api.get('/api/employees?minSalary=1500&maxSalary=3000'))).toEqual(['Asha Rao', 'Dev Patel', 'Lena Koch']);
  });

  test('pages follow each other without gaps or repeats', async () => {
    const { api } = setup();
    const first = await api.get('/api/employees?limit=2&page=1');
    const second = await api.get('/api/employees?limit=2&page=2');
    expect([...names(first), ...names(second)]).toEqual(['Asha Rao', 'Dev Patel', 'Lena Koch', 'Omar Aziz']);
    expect(second.body.pagination).toEqual({ page: 2, limit: 2, total: 6, totalPages: 3 });
  });

  test('rejects a page below 1', async () => {
    expect((await setup().api.get('/api/employees?page=0')).status).toBe(400);
  });
});

describe('employee records', () => {
  const nina = { name: 'Nina Roy', email: 'nina@example.com', departmentId: 3, salary: 900, hiredOn: '2025-05-01' };

  test('creating returns 201 and the stored employee', async () => {
    const response = await setup().api.post('/api/employees').send(nina);
    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ ...nina, departmentName: 'Legal', status: 'active' });
  });

  test('a department that does not exist is a validation error', async () => {
    const response = await setup().api.post('/api/employees').send({ ...nina, departmentId: 99 });
    expect(response.status).toBe(400);
  });

  test('an email address belongs to one employee', async () => {
    const response = await setup().api.post('/api/employees').send({ ...nina, email: 'asha@example.com' });
    expect(response.status).toBe(409);
  });

  test('an employee can leave their department', async () => {
    const { api } = setup();
    const response = await api.patch('/api/employees/1').send({ departmentId: null });
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ name: 'Asha Rao', departmentId: null });
  });

  test('a deleted employee is gone', async () => {
    const { api } = setup();
    expect((await api.delete('/api/employees/2')).status).toBe(204);
    expect((await api.get('/api/employees/2')).status).toBe(404);
  });
});

describe('departments', () => {
  test('a department name is unique', async () => {
    const response = await setup().api.post('/api/departments').send({ name: 'Finance', budget: 10 });
    expect(response.status).toBe(409);
  });

  test('a department with employees cannot be deleted', async () => {
    const { api } = setup();
    const response = await api.delete('/api/departments/1');
    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('DEPARTMENT_NOT_EMPTY');
    expect((await api.delete('/api/departments/3')).status).toBe(204);
  });
});
