'use strict';

const { parseEmployeeQuery } = require('../utils/validators');

module.exports = (employeeService) => ({
  list(req, res) {
    res.json(employeeService.list(parseEmployeeQuery(req.query)));
  },

  get(req, res) {
    res.json(employeeService.get(req.params.id));
  },

  create(req, res) {
    res.status(201).json(employeeService.create(req.body));
  },

  update(req, res) {
    res.json(employeeService.update(req.params.id, req.body));
  },

  remove(req, res) {
    employeeService.remove(req.params.id);
    res.status(204).end();
  },
});
