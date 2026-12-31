'use strict';

module.exports = (reportService) => ({
  summary(req, res) {
    res.json(reportService.summary());
  },

  departments(req, res) {
    res.json({ data: reportService.departments() });
  },
});
