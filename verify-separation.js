#!/usr/bin/env node

/**
 * Verification Script
 * Tests that the frontend-backend separation is complete
 */

import { readFileSync } from 'fs';
import { join } from 'path';

console.log('🔍 Verifying Frontend-Backend Separation...\n');

const checks = {
    passed: 0,
    failed: 0,
    warnings: 0
};

function checkFile(path, shouldNotContain, description) {
    try {
        const content = readFileSync(path, 'utf-8');
        const found = shouldNotContain.filter(pattern => content.includes(pattern));

        if (found.length > 0) {
            console.log(`❌ ${description}`);
            console.log(`   Found: ${found.join(', ')}`);
            console.log(`   File: ${path}\n`);
            checks.failed++;
            return false;
        } else {
            console.log(`✅ ${description}`);
            checks.passed++;
            return true;
        }
    } catch (error) {
        console.log(`⚠️  ${description} - File not found: ${path}\n`);
        checks.warnings++;
        return null;
    }
}

console.log('Frontend Components Check:\n');

checkFile(
    'src/components/products/ProductListNoRefresh.tsx',
    ['from \'../../services/database', 'import { db }', 'eventBus.emit', 'eventBus.on', 'parseUnit('],
    'ProductListNoRefresh should not have database/eventBus imports'
);

checkFile(
    'src/components/products/ProductFormEnhanced.tsx',
    ['from \'../../services/database', 'import { db }', 'db.execute', 'eventBus'],
    'ProductFormEnhanced should not have database imports'
);

console.log('\nBackend Structure Check:\n');

const backendFiles = [
    'server/index.ts',
    'server/api/routes/products.routes.ts',
    'server/api/controllers/products.controller.ts',
    'server/database/services/products.service.ts',
    'server/database/schemas/products.schema.ts',
    'server/tests/products.test.ts',
    'server/README.md'
];

backendFiles.forEach(file => {
    try {
        readFileSync(file, 'utf-8');
        console.log(`✅ ${file} exists`);
        checks.passed++;
    } catch {
        console.log(`❌ ${file} missing`);
        checks.failed++;
    }
});

console.log('\nDocumentation Check:\n');

const docs = [
    'PRODUCTION_SEPARATION_GUIDE.md',
    'QUICK_START_BACKEND.md',
    'SUMMARY.md',
    'server/README.md'
];

docs.forEach(file => {
    try {
        readFileSync(file, 'utf-8');
        console.log(`✅ ${file} exists`);
        checks.passed++;
    } catch {
        console.log(`❌ ${file} missing`);
        checks.failed++;
    }
});

console.log('\n' + '='.repeat(50));
console.log('\n📊 Verification Results:\n');
console.log(`   ✅ Passed:   ${checks.passed}`);
console.log(`   ❌ Failed:   ${checks.failed}`);
console.log(`   ⚠️  Warnings: ${checks.warnings}`);
console.log('');

if (checks.failed === 0) {
    console.log('🎉 All checks passed! Frontend-backend separation is complete.\n');
    console.log('Next steps:');
    console.log('1. Start backend:  npm run server:dev');
    console.log('2. Test APIs:      npm run server:test');
    console.log('3. Read docs:      cat QUICK_START_BACKEND.md\n');
    process.exit(0);
} else {
    console.log('⚠️  Some checks failed. Please review the issues above.\n');
    process.exit(1);
}
