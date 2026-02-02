#!/usr/bin/env node

/**
 * Development Helper for Torchbearer App
 * 
 * This script helps you quickly set up ngrok for local PDF testing
 * Run: node dev-setup.js
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Torchbearer Development Setup\n');

// Check if ngrok is installed
try {
    execSync('ngrok version', { stdio: 'ignore' });
    console.log('✅ Ngrok is installed');
} catch (error) {
    console.log('❌ Ngrok is not installed');
    console.log('📦 Installing ngrok globally...\n');
    try {
        execSync('npm install -g ngrok', { stdio: 'inherit' });
        console.log('\n✅ Ngrok installed successfully');
    } catch (installError) {
        console.error('❌ Failed to install ngrok. Please install manually:');
        console.error('   npm install -g ngrok');
        process.exit(1);
    }
}

console.log('\n📋 Instructions for Local Development:\n');
console.log('1. Start your Laravel backend:');
console.log('   cd /path/to/your/backend');
console.log('   php artisan serve\n');

console.log('2. In a NEW terminal, start ngrok:');
console.log('   ngrok http 8000\n');

console.log('3. Copy the HTTPS URL from ngrok (e.g., https://abc123.ngrok.io)\n');

console.log('4. Update src/services/api.js:');
console.log('   const API_BASE_URL = \'https://YOUR-NGROK-URL.ngrok.io\';\n');

console.log('5. Restart your Expo development server\n');

console.log('💡 Alternative: Use your computer\'s local IP address');
console.log('   - Find your IP: ipconfig (Windows) or ifconfig (Mac/Linux)');
console.log('   - Make sure your backend listens on 0.0.0.0:');
console.log('     php artisan serve --host=0.0.0.0\n');

console.log('🔒 For Production:');
console.log('   - Deploy backend to a public server');
console.log('   - Implement signed URLs (see SECURE_PDF_SOLUTION.md)');
console.log('   - Move files to private storage\n');

console.log('📖 Read SECURE_PDF_SOLUTION.md for complete details\n');
