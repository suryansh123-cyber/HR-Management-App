const axios = require('axios');

async function testProtected() {
    try {
        // 1. Login to get token
        const loginRes = await axios.post('http://localhost:5000/api/auth/login', {
            email: 'employee@company.com'
        });
        const token = loginRes.data.data.token;
        console.log('Got token:', token ? 'Yes' : 'No');

        // 2. Access protected route
        const profileRes = await axios.get('http://localhost:5000/api/profile', {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log('Profile access:', profileRes.data.success);
        console.log('User role:', profileRes.data.data.user.role);

    } catch (error) {
        console.error('Error:', error.response ? error.response.data : error.message);
    }
}

testProtected();
