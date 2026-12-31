# Sample cases

Each case starts with a freshly started service. Run them all, or one by its number:

```bash
npm run samples
npm run samples -- 3
```

A response can contain more fields than shown here. Names in angle brackets are values from an earlier response.

## 1. Employees on leave

npm start fills an empty database with this sample data.

**Step 1. Input**

```http
GET /api/employees?status=on_leave
```

**Expected output**

```http
200

{
  "data": [
    {
      "id": 3,
      "name": "Lena Koch",
      "departmentName": "Finance",
      "salary": 1500000,
      "status": "on_leave"
    }
  ]
}
```

## 2. An employee without a department

Priya Nair has no department yet, and must still be found.

**Step 1. Input**

```http
GET /api/employees/5
```

**Expected output**

```http
200

{ "id": 5, "name": "Priya Nair", "departmentId": null, "departmentName": null, "salary": 1200000 }
```

## 3. Filter by salary

Both ends of the range are included.

**Step 1. Input**

```http
GET /api/employees?minSalary=1500000&maxSalary=2400000&sort=salary&order=desc
```

**Expected output**

```http
200

{
  "data": [
    {
      "name": "Asha Rao",
      "salary": 2400000
    },
    {
      "name": "Dev Patel",
      "salary": 1800000
    },
    {
      "name": "Lena Koch",
      "salary": 1500000
    }
  ],
  "pagination": {
    "total": 3
  }
}
```

## 4. Pages follow the filter

Engineering has two people, so one per page makes two pages.

**Step 1. Input**

```http
GET /api/employees?departmentId=1&limit=1&page=2
```

**Expected output**

```http
200

{ "data": [{ "name": "Dev Patel" }], "pagination": { "page": 2, "limit": 1, "total": 2, "totalPages": 2 } }
```

## 5. Company summary

Four of the five salaries are known: 6900000 / 4 = 1725000.

**Step 1. Input**

```http
GET /api/reports/summary
```

**Expected output**

```http
200

{
  "headcount": 5,
  "totalSalary": 6900000,
  "averageSalary": 1725000,
  "withoutDepartment": 1,
  "withoutSalary": 1
}
```

## 6. Department report

Legal has nobody, but is still listed.

**Step 1. Input**

```http
GET /api/reports/departments
```

**Expected output**

```http
200

{
  "data": [
    {
      "id": 1,
      "name": "Engineering",
      "budget": 9000000,
      "headcount": 2,
      "totalSalary": 4200000,
      "averageSalary": 2100000,
      "remainingBudget": 4800000,
      "topEarner": {
        "id": 1,
        "name": "Asha Rao",
        "salary": 2400000
      }
    },
    {
      "id": 2,
      "name": "Finance",
      "budget": 3000000,
      "headcount": 2,
      "totalSalary": 1500000,
      "averageSalary": 1500000,
      "remainingBudget": 1500000,
      "topEarner": {
        "id": 3,
        "name": "Lena Koch",
        "salary": 1500000
      }
    },
    {
      "id": 3,
      "name": "Legal",
      "budget": 1000000,
      "headcount": 0,
      "totalSalary": 0,
      "averageSalary": null,
      "remainingBudget": 1000000,
      "topEarner": null
    }
  ]
}
```

## 7. An email address can be used once

Capital letters make no difference.

**Step 1. Input**

```http
POST /api/employees

{ "name": "Another Asha", "email": "ASHA@example.com", "hiredOn": "2025-05-01" }
```

**Expected output**

```http
409
```
