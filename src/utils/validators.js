'use strict';

const { badRequest } = require('./errors');

const STATUSES = ['active', 'on_leave', 'left'];
const SORT_FIELDS = ['name', 'salary', 'hiredOn'];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_LIMIT = 100;

const isText = (value) => typeof value === 'string' && value.trim() !== '';
const isMoney = (value) => Number.isSafeInteger(value) && value >= 0;

function isCalendarDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

const EMPLOYEE_RULES = {
  name: [isText, 'name is required'],
  email: [(value) => typeof value === 'string' && EMAIL_PATTERN.test(value), 'email must be a valid email address'],
  departmentId: [(value) => value === null || Number.isInteger(value), 'departmentId must be a department id or null'],
  salary: [(value) => value === null || isMoney(value), 'salary must be a whole number of at least 0, or null'],
  status: [(value) => STATUSES.includes(value), `status must be one of ${STATUSES.join(', ')}`],
  hiredOn: [isCalendarDate, 'hiredOn must be a date like 2025-03-31'],
};

/** Keeps the known fields of an employee and rejects the first one that is invalid. */
function validateEmployee(input, { partial = false } = {}) {
  const source = partial ? { ...input } : { departmentId: null, salary: null, status: 'active', ...input };
  const employee = {};
  for (const [field, [isValid, message]] of Object.entries(EMPLOYEE_RULES)) {
    if (source[field] === undefined && partial) continue;
    if (!isValid(source[field])) throw badRequest(message);
    employee[field] = source[field];
  }
  return employee;
}

function validateDepartment({ name, budget } = {}) {
  if (!isText(name)) throw badRequest('name is required');
  if (!isMoney(budget)) throw badRequest('budget must be a whole number of at least 0');
  return { name: name.trim(), budget };
}

function parseWholeNumber(value, name, min) {
  if (value === undefined) return undefined;
  if (!/^\d+$/.test(value) || Number(value) < min) throw badRequest(`${name} must be a whole number of at least ${min}`);
  return Number(value);
}

/** Turns the raw query string of the employee list into typed options. */
function parseEmployeeQuery(query) {
  const { status, sort = 'name', order = 'asc' } = query;
  if (status !== undefined && !STATUSES.includes(status)) throw badRequest(`status must be one of ${STATUSES.join(', ')}`);
  if (!SORT_FIELDS.includes(sort)) throw badRequest(`sort must be one of ${SORT_FIELDS.join(', ')}`);
  if (!['asc', 'desc'].includes(order)) throw badRequest('order must be asc or desc');
  return {
    search: query.search,
    departmentId: query.departmentId === 'none' ? null : parseWholeNumber(query.departmentId, 'departmentId', 1),
    status,
    sort,
    descending: order === 'desc',
    page: parseWholeNumber(query.page, 'page', 1) ?? 1,
    limit: Math.min(parseWholeNumber(query.limit, 'limit', 1) ?? 20, MAX_LIMIT),
  };
}

module.exports = { validateEmployee, validateDepartment, parseEmployeeQuery };
