/**
 * AUTOMATED API TEST RUNNER
 * Run all backend API tests automatically
 * 
 * Usage: node server/api/tests/run-tests.js
 */

const API_BASE_URL = 'http://localhost:3001';

// ANSI color codes for terminal output
const colors = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m',
    gray: '\x1b[90m'
};

let testsRun = 0;
let testsPassed = 0;
let testsFailed = 0;

/**
 * Make HTTP request
 */
async function makeRequest(method, endpoint, body = null) {
    const url = `${API_BASE_URL}${endpoint}`;
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json'
        }
    };

    if (body) {
        options.body = JSON.stringify(body);
    }

    try {
        const response = await fetch(url, options);
        const data = await response.json().catch(() => ({}));
        return {
            status: response.status,
            ok: response.ok,
            data
        };
    } catch (error) {
        return {
            status: 0,
            ok: false,
            error: error.message
        };
    }
}

/**
 * Test assertion
 */
function assert(condition, testName, expected, actual) {
    testsRun++;
    if (condition) {
        testsPassed++;
        console.log(`${colors.green}✓${colors.reset} ${testName}`);
    } else {
        testsFailed++;
        console.log(`${colors.red}✗${colors.reset} ${testName}`);
        console.log(`  ${colors.gray}Expected: ${expected}${colors.reset}`);
        console.log(`  ${colors.gray}Actual: ${actual}${colors.reset}`);
    }
}

/**
 * Test group header
 */
function describe(groupName) {
    console.log(`\n${colors.cyan}${groupName}${colors.reset}`);
    console.log(colors.gray + '─'.repeat(60) + colors.reset);
}

/**
 * Test health check
 */
async function testHealthCheck() {
    describe('HEALTH CHECK');

    const response = await makeRequest('GET', '/health');
    assert(response.ok, 'Server health check returns 200', '200', response.status);
    assert(response.data.status === 'ok', 'Health status is "ok"', 'ok', response.data.status);
}

/**
 * Test Customers API
 */
async function testCustomersAPI() {
    describe('CUSTOMERS API - GET ALL');

    // Get all customers
    let response = await makeRequest('GET', '/api/customers');
    assert(response.ok, 'GET /api/customers returns 200', '200', response.status);
    assert(response.data.success === true, 'Response success is true', 'true', response.data.success);
    assert(Array.isArray(response.data.data), 'Response data is an array', 'array', typeof response.data.data);

    // Get customers with search
    response = await makeRequest('GET', '/api/customers?search=test');
    assert(response.ok, 'GET /api/customers?search=test returns 200', '200', response.status);

    // Get customers with pagination
    response = await makeRequest('GET', '/api/customers?limit=10&offset=0');
    assert(response.ok, 'GET /api/customers with pagination returns 200', '200', response.status);
    assert(response.data.data.length <= 10, 'Pagination limit works', '≤10', response.data.data.length);

    describe('CUSTOMERS API - CREATE');

    // Create customer
    const newCustomer = {
        name: 'Test Customer API',
        phone: '03001234567',
        address: 'Test Address'
    };
    response = await makeRequest('POST', '/api/customers', newCustomer);
    assert(response.ok, 'POST /api/customers creates customer', '201', response.status);
    assert(response.data.success === true, 'Create response success is true', 'true', response.data.success);

    const createdId = response.data.data?.id;

    // Test validation - empty name
    response = await makeRequest('POST', '/api/customers', { name: '' });
    assert(response.status === 400, 'POST with empty name returns 400', '400', response.status);

    // Test validation - no name
    response = await makeRequest('POST', '/api/customers', { phone: '123' });
    assert(response.status === 400, 'POST without name returns 400', '400', response.status);

    if (createdId) {
        describe('CUSTOMERS API - GET SINGLE');

        // Get single customer
        response = await makeRequest('GET', `/api/customers/${createdId}`);
        assert(response.ok, `GET /api/customers/${createdId} returns 200`, '200', response.status);
        assert(response.data.data?.id === createdId, 'Customer ID matches', createdId, response.data.data?.id);

        describe('CUSTOMERS API - UPDATE');

        // Update customer
        response = await makeRequest('PUT', `/api/customers/${createdId}`, {
            name: 'Updated Test Customer'
        });
        assert(response.ok, `PUT /api/customers/${createdId} updates customer`, '200', response.status);

        // Update with invalid data
        response = await makeRequest('PUT', `/api/customers/${createdId}`, {
            name: ''
        });
        assert(response.status === 400, 'PUT with empty name returns 400', '400', response.status);

        describe('CUSTOMERS API - DELETE');

        // Soft delete
        response = await makeRequest('DELETE', `/api/customers/${createdId}`);
        assert(response.ok, `DELETE /api/customers/${createdId} soft deletes`, '200', response.status);

        // Permanent delete
        response = await makeRequest('DELETE', `/api/customers/${createdId}/permanent`);
        assert(response.ok, `DELETE /api/customers/${createdId}/permanent hard deletes`, '200', response.status);
    }

    describe('CUSTOMERS API - STATISTICS');

    // Get stats
    response = await makeRequest('GET', '/api/customers/stats');
    assert(response.ok, 'GET /api/customers/stats returns 200', '200', response.status);
    assert(typeof response.data.data?.total === 'number', 'Stats contains total', 'number', typeof response.data.data?.total);
}

/**
 * Test Products API
 */
async function testProductsAPI() {
    describe('PRODUCTS API - GET ALL');

    // Get all products
    let response = await makeRequest('GET', '/api/products');
    assert(response.ok, 'GET /api/products returns 200', '200', response.status);
    assert(response.data.success === true, 'Response success is true', 'true', response.data.success);
    assert(Array.isArray(response.data.data), 'Response data is an array', 'array', typeof response.data.data);

    describe('PRODUCTS API - CREATE');

    // Create product
    const newProduct = {
        name: 'Test Product API',
        category: 'test',
        rate_per_unit: 100
    };
    response = await makeRequest('POST', '/api/products', newProduct);
    assert(response.ok, 'POST /api/products creates product', '201', response.status);

    const createdId = response.data.data?.id;

    if (createdId) {
        describe('PRODUCTS API - UPDATE & DELETE');

        // Update product
        response = await makeRequest('PUT', `/api/products/${createdId}`, {
            name: 'Updated Test Product'
        });
        assert(response.ok, `PUT /api/products/${createdId} updates product`, '200', response.status);

        // Delete product
        response = await makeRequest('DELETE', `/api/products/${createdId}`);
        assert(response.ok, `DELETE /api/products/${createdId} deletes product`, '200', response.status);
    }

    describe('PRODUCTS API - CATEGORIES');

    // Get categories
    response = await makeRequest('GET', '/api/products/categories');
    assert(response.ok, 'GET /api/products/categories returns 200', '200', response.status);
}

/**
 * Main test runner
 */
async function runAllTests() {
    console.log('\n' + colors.blue + '═'.repeat(60) + colors.reset);
    console.log(colors.blue + '   AUTOMATED API TEST SUITE' + colors.reset);
    console.log(colors.blue + '═'.repeat(60) + colors.reset);
    console.log(`${colors.gray}Base URL: ${API_BASE_URL}${colors.reset}\n`);

    const startTime = Date.now();

    try {
        // Check if server is running
        const healthCheck = await makeRequest('GET', '/health');
        if (!healthCheck.ok) {
            console.log(`${colors.red}✗ Server is not running on ${API_BASE_URL}${colors.reset}`);
            console.log(`${colors.yellow}  Please start server: npm run server:dev${colors.reset}\n`);
            process.exit(1);
        }

        // Run all test suites
        await testHealthCheck();
        await testCustomersAPI();
        await testProductsAPI();

        // Summary
        const duration = Date.now() - startTime;
        console.log('\n' + colors.blue + '═'.repeat(60) + colors.reset);
        console.log(colors.blue + '   TEST SUMMARY' + colors.reset);
        console.log(colors.blue + '═'.repeat(60) + colors.reset);
        console.log(`Total Tests: ${testsRun}`);
        console.log(`${colors.green}Passed: ${testsPassed}${colors.reset}`);
        console.log(`${colors.red}Failed: ${testsFailed}${colors.reset}`);
        console.log(`Duration: ${duration}ms`);
        console.log(colors.blue + '═'.repeat(60) + colors.reset + '\n');

        if (testsFailed > 0) {
            process.exit(1);
        }

    } catch (error) {
        console.error(`${colors.red}✗ Test runner error:${colors.reset}`, error.message);
        process.exit(1);
    }
}

// Run tests
runAllTests();
