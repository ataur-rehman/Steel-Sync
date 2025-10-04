/**
 * VERIFICATION: Test Backend Independence
 * 
 * This script tests if backend can run completely independently
 */

console.log('🧪 Testing Backend Server Independence...\n');

async function testBackend() {
    const BASE_URL = 'http://localhost:3001';

    try {
        console.log('1️⃣ Testing Health Check...');
        const healthResponse = await fetch(`${BASE_URL}/health`);

        if (!healthResponse.ok) {
            throw new Error('Health check failed');
        }

        const healthData = await healthResponse.json();
        console.log('✅ Health check passed:', healthData);
        console.log('');

        console.log('2️⃣ Testing GET /api/products...');
        const productsResponse = await fetch(`${BASE_URL}/api/products`);

        if (!productsResponse.ok) {
            throw new Error('Get products failed');
        }

        const productsData = await productsResponse.json();
        console.log('✅ Get products passed');
        console.log(`   Found ${productsData.data.length} products`);
        console.log('');

        console.log('3️⃣ Testing POST /api/products...');
        const createResponse = await fetch(`${BASE_URL}/api/products`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name: 'Test Product from Script',
                category: 'Test',
                unit_type: 'piece',
                rate_per_unit: 100,
                current_stock: '10',
                min_stock_alert: '5',
                track_inventory: 1
            })
        });

        if (!createResponse.ok) {
            throw new Error('Create product failed');
        }

        const createData = await createResponse.json();
        console.log('✅ Create product passed');
        console.log(`   Created product ID: ${createData.data.id}`);
        console.log('');

        console.log('🎉 ALL TESTS PASSED!');
        console.log('✅ Backend server is running independently!');
        console.log('');
        console.log('📊 Summary:');
        console.log('   ✅ Health check works');
        console.log('   ✅ GET /api/products works');
        console.log('   ✅ POST /api/products works');
        console.log('   ✅ Backend is completely independent from frontend!');

    } catch (error) {
        console.error('❌ TEST FAILED:', error.message);
        console.log('');
        console.log('💡 Make sure backend server is running:');
        console.log('   npm run server:dev');
        console.log('');
        process.exit(1);
    }
}

// Run tests
testBackend();
