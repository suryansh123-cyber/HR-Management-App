const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('../src/models/user.model');
require('dotenv').config();

const setOwnerPassword = async () => {
    try {
        console.log("Connecting to DB...");
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');

        const email = 'owner@company.com';
        const rawPassword = 'owner@123';
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(rawPassword, saltRounds);

        const userData = {
            id: 'owner_default',
            name: 'Company Owner',
            email: email,
            password: hashedPassword,
            phone: '0000000000',
            aadhaar: '000000000000',
            role: 'OWNER',
            onboardingStatus: 'COMPLETED'
        };

        const user = await User.findOneAndUpdate(
            { email: email },
            userData,
            { upsert: true, new: true }
        );

        console.log(`Successfully set password for ${email}`);
        console.log(`User role: ${user.role}`);

        await mongoose.connection.close();
        process.exit(0);
    } catch (err) {
        console.error('Error setting owner password:', err.message);
        process.exit(1);
    }
};

setOwnerPassword();
