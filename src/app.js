'use strict';

const express = require('express');
const DepartmentRepository = require('./repositories/departmentRepository');
const EmployeeRepository = require('./repositories/employeeRepository');
const ReportRepository = require('./repositories/reportRepository');
const DepartmentService = require('./services/departmentService');
const EmployeeService = require('./services/employeeService');
const ReportService = require('./services/reportService');
const createRoutes = require('./routes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

function createApp({ db }) {
  const departments = new DepartmentRepository(db);
  const employees = new EmployeeRepository(db);
  const services = {
    departmentService: new DepartmentService(departments, employees),
    employeeService: new EmployeeService(employees, departments),
    reportService: new ReportService(new ReportRepository(db)),
  };

  const app = express();
  app.use(express.json());
  app.get('/health', (req, res) => res.json({ status: 'ok' }));
  app.use('/api', createRoutes(services));
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
