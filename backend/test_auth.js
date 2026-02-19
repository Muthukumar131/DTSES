const axios = require('axios');

const API_URL = 'http://localhost:5000/api/auth';

const testAuth = async () => {
    try {
        // 1. Register a user
        console.log('Registering user...');
        try {
            await axios.post(`${API_URL}/register`, {
                name: 'Test Admin',
                email: 'admin@test.com',
                password: 'password123',
                role: 'admin'
            });
        } catch (e) {
            if (e.response && e.response.data.message === 'User already exists') {
                console.log('User already exists, proceeding to login...');
            } else {
                throw e;
            }
        }

        // 2. Login
        console.log('Logging in...');
        const loginRes = await axios.post(`${API_URL}/login`, {
            email: 'admin@test.com',
            password: 'password123'
        });
        const token = loginRes.data.token;
        console.log('Login successful, token received.');

        // 3. Access protected route
        console.log('Accessing protected route...');
        const meRes = await axios.get(`${API_URL}/me`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log('Protected route accessed:', meRes.data);

        // 4. Test unauthorized access
        console.log('Testing unauthorized access...');
        try {
            await axios.get(`${API_URL}/me`);
        } catch (error) {
            if (error.response && error.response.status === 401) {
                console.log('Unauthorized access correctly blocked.');
            } else {
                console.error('Unexpected error for unauthorized access:', error.message);
            }
        }

    } catch (error) {
        console.error('Test failed:', error.response ? error.response.data : error.message);
    }
};

testAuth();
