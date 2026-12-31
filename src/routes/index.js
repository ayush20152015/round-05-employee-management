'use strict';

const { Router } = require('express');
const createDepartmentController = require('../controllers/departmentController');
const createEmployeeController = require('../controllers/employeeController');
const createReportController = require('../controllers/reportController');

function createRoutes({ departmentService, employeeService, reportService }) {
  const router = Router();
  const departments = createDepartmentController(departmentService);
  const employees = createEmployeeController(employeeService);
  const reports = createReportController(reportService);

  router.get('/departments', departments.list);
  router.post('/departments', departments.create);
  router.get('/departments/:id', departments.get);
  router.delete('/departments/:id', departments.remove);

  router.get('/employees', employees.list);
  router.post('/employees', employees.create);
  router.get('/employees/:id', employees.get);
  router.patch('/employees/:id', employees.update);
  router.delete('/employees/:id', employees.remove);

  router.get('/reports/summary', reports.summary);
  router.get('/reports/departments', reports.departments);
  return router;
}

module.exports = createRoutes;
