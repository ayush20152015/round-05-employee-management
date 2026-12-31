'use strict';

const { setup } = require('../helpers');

describe('GET /api/reports/summary', () => {
  test('describes everybody who has not left', async () => {
    const response = await setup().api.get('/api/reports/summary');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      headcount: 5, totalSalary: 7700, averageSalary: 1925, withoutDepartment: 1, withoutSalary: 1,
    });
  });
});

describe('GET /api/reports/departments', () => {
  test('lists every department by name, including empty ones', async () => {
    const { body } = await setup().api.get('/api/reports/departments');
    expect(body.data.map((row) => [row.name, row.headcount])).toEqual([['Engineering', 2], ['Finance', 2], ['Legal', 0]]);
  });

  test('reports salaries, budget and the top earner', async () => {
    const { body } = await setup().api.get('/api/reports/departments');
    expect(body.data[0]).toEqual({
      id: 1, name: 'Engineering', budget: 9000, headcount: 2, totalSalary: 5000, averageSalary: 2500, remainingBudget: 4000,
      topEarner: { id: 1, name: 'Asha Rao', salary: 3000 },
    });
  });

  test('has no rows without departments', async () => {
    const { api } = setup({ departments: [], employees: [] });
    expect((await api.get('/api/reports/departments')).body).toEqual({ data: [] });
  });
});
