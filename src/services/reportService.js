'use strict';

class ReportService {
  constructor(reportRepository) {
    this.reports = reportRepository;
  }

  summary() {
    return this.reports.companyTotals();
  }

  departments() {
    return this.reports.departmentTotals();
  }
}

module.exports = ReportService;
