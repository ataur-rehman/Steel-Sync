# 🧪 API TESTING GUIDE

Complete guide for testing your backend APIs easily and automatically.

---

## 📋 Table of Contents

1. [Quick Start](#quick-start)
2. [Method 1: REST Client (VS Code)](#method-1-rest-client-vs-code)
3. [Method 2: Automated Test Runner](#method-2-automated-test-runner)
4. [Method 3: Thunder Client (VS Code)](#method-3-thunder-client-vs-code)
5. [Method 4: Postman](#method-4-postman)
6. [Adding Tests for New Pages](#adding-tests-for-new-pages)

---

## 🚀 Quick Start

### Prerequisites
1. **Start the backend server:**
   ```bash
   npm run server:dev
   ```
   
2. **Verify server is running:**
   - Should see: `http://localhost:3001`

---

## Method 1: REST Client (VS Code)

**Best for:** Quick manual testing, debugging individual endpoints

### Installation

1. Install **REST Client** extension by Huachao Mao in VS Code
2. Open any `.http` file in `server/api/tests/`

### Test Files Created

- **`server/api/tests/customers.http`** - All customer API tests
- **`server/api/tests/products.http`** - All product API tests

### How to Use

1. Open `server/api/tests/customers.http`
2. Click **"Send Request"** above any test
3. View response in split window

### Example

```http
### Test: Get All Customers
GET {{baseUrl}}/api/customers
Accept: application/json

### Test: Create Customer
POST {{baseUrl}}/api/customers
Content-Type: application/json

{
  "name": "John Doe",
  "phone": "03001234567"
}
```

### Features

✅ **40+ pre-written test cases** for customers  
✅ **20+ pre-written test cases** for products  
✅ Variables (e.g., `@baseUrl`, `@customerId`)  
✅ Instant response preview  
✅ Test validation errors, edge cases  
✅ Copy/paste friendly  

### Tests Included

**Customers API:**
- ✅ Get all customers (with filters, search, pagination, sorting)
- ✅ Get single customer
- ✅ Create customer (with validation tests)
- ✅ Update customer (full & partial)
- ✅ Soft delete customer
- ✅ Permanent delete customer
- ✅ Get customer statistics
- ✅ Error handling tests

**Products API:**
- ✅ Get all products (with filters, search, pagination)
- ✅ Get single product
- ✅ Create product
- ✅ Update product
- ✅ Delete product
- ✅ Get product categories

---

## Method 2: Automated Test Runner

**Best for:** Continuous testing, CI/CD, regression testing

### Installation

Already created! File: `server/api/tests/run-tests.js`

### How to Use

```bash
# Make sure server is running first
npm run server:dev

# Then in another terminal, run tests
node server/api/tests/run-tests.js
```

### Output Example

```
═══════════════════════════════════════════════════════
   AUTOMATED API TEST SUITE
═══════════════════════════════════════════════════════

HEALTH CHECK
────────────────────────────────────────────────────────
✓ Server health check returns 200
✓ Health status is "ok"

CUSTOMERS API - GET ALL
────────────────────────────────────────────────────────
✓ GET /api/customers returns 200
✓ Response success is true
✓ Response data is an array
✓ GET /api/customers?search=test returns 200
✓ Pagination limit works

CUSTOMERS API - CREATE
────────────────────────────────────────────────────────
✓ POST /api/customers creates customer
✓ POST with empty name returns 400

═══════════════════════════════════════════════════════
   TEST SUMMARY
═══════════════════════════════════════════════════════
Total Tests: 25
Passed: 25
Failed: 0
Duration: 432ms
```

### Features

✅ **Automated test execution**  
✅ **Color-coded output**  
✅ **Test statistics**  
✅ **Error reporting**  
✅ **CI/CD ready**  
✅ **Exit codes (0 = success, 1 = failure)**  

---

## Method 3: Thunder Client (VS Code)

**Best for:** Visual testing, saving test collections

### Installation

1. Install **Thunder Client** extension in VS Code
2. Click Thunder Client icon in sidebar

### Setup

1. Create new collection: "Backend API Tests"
2. Import from `.http` files (or create manually)
3. Set environment variables:
   - `baseUrl`: `http://localhost:3001`

### Features

✅ Beautiful UI  
✅ Save test collections  
✅ Environment variables  
✅ Test history  
✅ Export/Import tests  

---

## Method 4: Postman

**Best for:** Team collaboration, advanced testing

### Setup

1. Download Postman
2. Import the test files (can convert from `.http` format)
3. Set environment: `baseUrl = http://localhost:3001`

---

## 📝 Adding Tests for New Pages

When you add a new API endpoint (e.g., Invoices, Payments), follow this pattern:

### 1. Create Test File

**File:** `server/api/tests/invoices.http`

```http
@baseUrl = http://localhost:3001
@invoiceId = 1

### Test: Get All Invoices
GET {{baseUrl}}/api/invoices
Accept: application/json

### Test: Get Invoice by ID
GET {{baseUrl}}/api/invoices/{{invoiceId}}
Accept: application/json

### Test: Create Invoice
POST {{baseUrl}}/api/invoices
Content-Type: application/json

{
  "customer_id": 1,
  "items": [
    { "product_id": 1, "quantity": 10 }
  ]
}

### Test: Update Invoice
PUT {{baseUrl}}/api/invoices/{{invoiceId}}
Content-Type: application/json

{
  "status": "paid"
}

### Test: Delete Invoice
DELETE {{baseUrl}}/api/invoices/{{invoiceId}}
Accept: application/json
```

### 2. Add to Automated Test Runner

**File:** `server/api/tests/run-tests.js`

Add this function:

```javascript
async function testInvoicesAPI() {
    describe('INVOICES API - GET ALL');
    
    let response = await makeRequest('GET', '/api/invoices');
    assert(response.ok, 'GET /api/invoices returns 200', '200', response.status);
    
    describe('INVOICES API - CREATE');
    
    const newInvoice = {
        customer_id: 1,
        items: [{ product_id: 1, quantity: 10 }]
    };
    response = await makeRequest('POST', '/api/invoices', newInvoice);
    assert(response.ok, 'POST /api/invoices creates invoice', '201', response.status);
    
    // Add more tests...
}
```

Then add to `runAllTests()`:

```javascript
async function runAllTests() {
    // ... existing code ...
    await testHealthCheck();
    await testCustomersAPI();
    await testProductsAPI();
    await testInvoicesAPI(); // ← Add your new tests
}
```

### 3. Test Template for Any New API

```http
###############################################################################
# [API_NAME] API - TEST SUITE
###############################################################################

@baseUrl = http://localhost:3001
@itemId = 1

### ============================================
### GET ALL
### ============================================

### Test: Get All Items
GET {{baseUrl}}/api/[endpoint]
Accept: application/json

### Test: Get with Search
GET {{baseUrl}}/api/[endpoint]?search=test
Accept: application/json

### Test: Get with Filters
GET {{baseUrl}}/api/[endpoint]?status=active
Accept: application/json

### Test: Get with Pagination
GET {{baseUrl}}/api/[endpoint]?limit=10&offset=0
Accept: application/json

### ============================================
### GET SINGLE
### ============================================

### Test: Get Item by ID
GET {{baseUrl}}/api/[endpoint]/{{itemId}}
Accept: application/json

### ============================================
### CREATE
### ============================================

### Test: Create Item (Valid)
POST {{baseUrl}}/api/[endpoint]
Content-Type: application/json

{
  "field1": "value1",
  "field2": "value2"
}

### Test: Create Item - VALIDATION ERROR
POST {{baseUrl}}/api/[endpoint]
Content-Type: application/json

{
  "field1": ""
}

### ============================================
### UPDATE
### ============================================

### Test: Update Item
PUT {{baseUrl}}/api/[endpoint]/{{itemId}}
Content-Type: application/json

{
  "field1": "updated_value"
}

### ============================================
### DELETE
### ============================================

### Test: Delete Item
DELETE {{baseUrl}}/api/[endpoint]/{{itemId}}
Accept: application/json
```

---

## 🎯 Best Practices

### 1. **Test Every Endpoint**
- ✅ Happy path (valid data)
- ✅ Validation errors (empty fields, invalid data)
- ✅ Not found errors (invalid IDs)
- ✅ Edge cases (very long strings, special characters)

### 2. **Use Variables**
```http
@baseUrl = http://localhost:3001
@customerId = 1

GET {{baseUrl}}/api/customers/{{customerId}}
```

### 3. **Test in Order**
1. Health check
2. GET (read operations)
3. POST (create)
4. PUT (update)
5. DELETE (delete)

### 4. **Document Expected Responses**
```http
### Test: Get Customer by ID
# Expected: 200 OK
# Response: { "success": true, "data": { "id": 1, "name": "..." } }
GET {{baseUrl}}/api/customers/1
```

---

## 🔄 Workflow

### Daily Development
```bash
# 1. Start server
npm run server:dev

# 2. Test with REST Client (.http files)
# Open server/api/tests/customers.http
# Click "Send Request" on tests you're working on

# 3. Run automated tests before committing
node server/api/tests/run-tests.js
```

### Adding New Feature
```bash
# 1. Create backend API endpoint
# 2. Create test file: server/api/tests/[feature].http
# 3. Add tests to run-tests.js
# 4. Test manually with REST Client
# 5. Run automated tests
# 6. Commit when all tests pass
```

---

## 📚 Test Coverage

### Current Coverage

**Customers API:** ✅ **40+ tests**
- All CRUD operations
- Validation tests
- Error handling
- Edge cases
- Statistics

**Products API:** ✅ **20+ tests**
- All CRUD operations
- Categories endpoint
- Filters and search

### When to Add More Tests

- ✅ New API endpoint created
- ✅ New validation rule added
- ✅ Bug found (add regression test)
- ✅ Complex business logic added

---

## 🛠 Troubleshooting

### Server Not Running
```
Error: Cannot connect to http://localhost:3001
Solution: npm run server:dev
```

### Port Already in Use
```
Error: EADDRINUSE: address already in use :::3001
Solution: Kill the process or change PORT in .env
```

### Tests Failing
1. Check server logs
2. Verify database exists
3. Check test data (IDs, names)
4. Run tests individually to isolate issue

---

## 🎉 Summary

You now have **3 easy ways** to test your APIs:

1. **REST Client (.http files)** - Quick manual testing
2. **Automated Runner (run-tests.js)** - Automated testing
3. **Thunder Client / Postman** - Visual testing

**All tests automatically update when you:**
- Add new endpoints
- Add new pages
- Modify existing APIs

Just follow the templates and patterns provided! 🚀
