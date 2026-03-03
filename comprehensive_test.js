// Comprehensive System Test
const axios = require('axios');

const API_BASE = 'http://localhost:3000/api';

async function testSystem() {
    console.log('=== COMPREHENSIVE SYSTEM TEST ===\n');
    
    // Test 1: Departments API
    console.log('1. Testing Departments API...');
    try {
        const depts = await axios.get(`${API_BASE}/departments`);
        console.log('✅ Departments API:', depts.data.length, 'departments found');
    } catch (error) {
        console.log('❌ Departments API failed:', error.message);
    }
    
    // Test 2: Authentication
    console.log('\n2. Testing Authentication...');
    try {
        const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
            email: 'bosstpsby17@gmail.com',
            password: '123456'
        });
        console.log('✅ Login successful');
        const token = loginResponse.data.token;
        
        // Test 3: Protected Profile Endpoint
        console.log('\n3. Testing Protected Profile Endpoint...');
        const profile = await axios.get(`${API_BASE}/user/profile`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log('✅ Profile endpoint works:', profile.data.username);
        
        return { success: true, token, user: profile.data };
    } catch (error) {
        console.log('❌ Authentication failed:', error.response?.data || error.message);
        return { success: false, error: error.message };
    }
}

testSystem().catch(console.error);
