'use strict';

module.exports = (departmentService) => ({
  list(req, res) {
    res.json({ data: departmentService.list() });
  },

  get(req, res) {
    res.json(departmentService.get(req.params.id));
  },

  create(req, res) {
    res.status(201).json(departmentService.create(req.body));
  },

  remove(req, res) {
    departmentService.remove(req.params.id);
    res.status(204).end();
  },
});
