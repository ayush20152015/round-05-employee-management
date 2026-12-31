# Employee API

## Overview

The HR team keeps the employee directory in this service and builds its monthly reports from it. Data is
stored in SQLite. HR has stopped trusting the numbers, and the department report they asked for exists only as
a first draft.

`npm start` creates `employees.db` in this folder with a few sample rows. Delete that file to start again.

## What already works

- Creating, reading, changing and deleting employees
- Creating, listing and reading departments
- Filtering employees by department and status, and sorting them
- A first version of both reports

## Required changes

1. **Department report.** `GET /api/reports/departments` must return everything documented below.
2. **Salary filter.** Support `minSalary` and `maxSalary` on the employee list.
3. **Search.** `search` must work together with every other filter.
4. **Summary.** Every number in `GET /api/reports/summary` must be right.
5. **Consistency.** Contradictory data must be refused, by the service and by the database.

## Bug reports

**HR-501: New colleagues can't be found.** Someone who isn't in a department yet doesn't appear in the list, and
opening them directly answers `404`.

**HR-503: Search ignores the filters.** Searching for "rao" among active employees also shows people who left.
Searching for `%` shows everybody.

**HR-505: Wrong number of pages.** The page count is the same whatever I filter. Some people appear on two pages,
and others on none.

**HR-506: Sorting by salary.** People without a salary should always come last. People with the same salary change
places between requests.

**HR-508: Can't remove somebody from a department.** The request succeeds, but nothing changes.

**HR-511: Average salary too low.** The company average is lower than we calculate by hand, and the counts of
people without a department or salary are always 0.

**HR-513: Two people with one email address.** We also have entries that differ only in capital letters.

**HR-514: Error when deleting a department.** Deleting a department that still has employees answers "Something
went wrong".

## API

Errors look like `{ "error": { "code": "VALIDATION_ERROR", "message": "..." } }`. Invalid input answers `400`, and an
unknown employee or department in the URL answers `404`.

### Employees

| Method and path | Success | Other errors |
|---|---|---|
| `GET /api/employees` | `200`, a page of employees | |
| `POST /api/employees` | `201` and the employee | `409` email in use |
| `GET /api/employees/:id` | `200` | |
| `PATCH /api/employees/:id` | `200` and the employee | `409` email in use |
| `DELETE /api/employees/:id` | `204`, no body | |

Body. `name`, `email` and `hiredOn` are required when creating:

```json
{ "name": "Asha Rao", "email": "asha@example.com", "departmentId": 1, "salary": 2400000, "status": "active", "hiredOn": "2021-04-01" }
```

Responses also contain `id` and `departmentName`. Query parameters of the list:

| Parameter | Meaning |
|---|---|
| `search` | Text found in the name or the email address, ignoring case |
| `departmentId` | A department id, or `none` for people without a department |
| `status` | `active`, `on_leave` or `left` |
| `minSalary`, `maxSalary` | Inclusive range of whole numbers from 0. `minSalary` above `maxSalary` is an error |
| `sort` | `name` (default, ignoring case), `salary` or `hiredOn` |
| `order` | `asc` (default) or `desc` |
| `page` | From 1. Default 1 |
| `limit` | From 1. Default 20; values above 100 are treated as 100 |

```json
{ "data": [], "pagination": { "page": 1, "limit": 20, "total": 0, "totalPages": 0 } }
```

### Departments

| Method and path | Body | Success | Other errors |
|---|---|---|---|
| `GET /api/departments` | none | `200` and `{ "data": [department] }` | |
| `POST /api/departments` | `{ "name": "Legal", "budget": 1000000 }` | `201` | `409` name in use |
| `GET /api/departments/:id` | none | `200` | |
| `DELETE /api/departments/:id` | none | `204`, no body | `409` `DEPARTMENT_NOT_EMPTY` |

### Reports

`GET /api/reports/summary`:

```json
{ "headcount": 5, "totalSalary": 7700, "averageSalary": 1925, "withoutDepartment": 1, "withoutSalary": 1 }
```

`GET /api/reports/departments`, ordered by name:

```json
{
  "data": [{
    "id": 1, "name": "Engineering", "budget": 9000, "headcount": 2, "totalSalary": 5000, "averageSalary": 2500,
    "remainingBudget": 4000, "topEarner": { "id": 1, "name": "Asha Rao", "salary": 3000 }
  }]
}
```

## Business rules

- `departmentId` and `salary` can be `null`: no department yet, or a salary that isn't known. In an update, `null`
  clears the value, and fields that aren't sent stay as they are.
- `departmentId` must be an existing department. Otherwise the request is invalid (`400`).
- A salary is a whole number from 0. A salary of 0 is known. `hiredOn` is a real date written `YYYY-MM-DD`.
- Email addresses and department names are unique, ignoring case. The database must enforce this for email
  addresses too, not only the service.
- A salary filter never matches an unknown salary. Search treats every character literally.
- Unknown salaries come last in both sort directions. Equal values are ordered by `id`.
- A department can only be deleted when no employee refers to it, whatever their status is.
- Reports leave out people with the status `left`. People on leave count.
- Unknown salaries count towards the headcount, but not towards the average. An average has at most two decimals,
  and is `null` when no salary is known. Totals are 0 when there is nothing to add.
- The department report contains every department, also without employees. `remainingBudget` can be negative.
  `topEarner` is the person with the highest salary; when several earn the same, the one hired first. It is `null`
  when no salary is known.

## Sample cases

[SAMPLE_CASES.md](SAMPLE_CASES.md) shows requests with their expected output. `npm run samples` runs them and shows the difference
between the expected and the received output.

## Running the project

Requires Node.js 20 or newer. Run these from this folder.

```bash
npm install
cp .env.example .env     # optional: only needed to change the port
npm start                # http://localhost:3005
```

```bash
npm test                 # everything
npm run samples          # the sample cases
npm run test:unit
npm run test:integration
npm run test:api
npx jest -t "part of a test name"
npm run lint
```

## What to submit

Suggested time: **75 minutes**.

- Resolve every bug report and complete every item under "Required changes". Some of the provided
  tests and sample cases fail today; all of them should pass when you are done.
- The tests and sample cases are examples, not the full specification. This document is the specification,
  and your work is assessed against all of it.
- You don't have to write tests. Leave the provided tests and `samples/` as they are.
- Keep what already works working, and keep the documented endpoints, status codes and the exports
  that the existing tests use.
- Leave your finished work in this folder. No build step or packaging is needed.
