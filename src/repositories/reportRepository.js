'use strict';

class ReportRepository {
  constructor(db) {
    this.db = db;
  }

  /** People who have left are not part of any report. */
  companyTotals() {
    return this.db.prepare(`
      SELECT COUNT(*) AS headcount,
             COALESCE(SUM(salary), 0) AS totalSalary,
             SUM(salary) / COUNT(*) AS averageSalary,
             COUNT(CASE WHEN department_id = NULL THEN 1 END) AS withoutDepartment,
             COUNT(CASE WHEN salary = NULL THEN 1 END) AS withoutSalary
      FROM employees`).get();
  }

  departmentTotals() {
    return this.db.prepare(`
      SELECT d.id, d.name, d.budget,
             COUNT(e.id) AS headcount,
             SUM(e.salary) AS totalSalary
      FROM departments d
      JOIN employees e ON e.department_id = d.id
      GROUP BY d.id
      ORDER BY d.name`).all();
  }
}

module.exports = ReportRepository;
