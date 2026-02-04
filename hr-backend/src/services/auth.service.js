const userRepository = require('../repositories/user.repository');
const User = require('../models/user.model');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const registerUser = async (userData) => {
    const { firstName, lastName, email, phone, aadhaar, password } = userData;

    const existingUser = await userRepository.findUserByEmail(email);
    if (existingUser) {
        throw new Error("Email already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
        id: Date.now().toString(), // Simple unique ID for now
        name: `${firstName} ${lastName}`,
        email,
        phone,
        aadhaar,
        password: hashedPassword,
        role: 'EMPLOYEE',
        onboardingStatus: 'PENDING'
    });

    await newUser.save();
    return { success: true, message: "User registered successfully" };
};

const loginUser = async (email, password) => {
    const user = await userRepository.findUserByEmail(email);
    if (!user) {
        throw new Error("User not found");
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        throw new Error("Invalid password");
    }

    const token = jwt.sign(
        { userId: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
    );

    return {
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            onboardingStatus: user.onboardingStatus
        },
        token
    };
};

module.exports = { loginUser, registerUser };
