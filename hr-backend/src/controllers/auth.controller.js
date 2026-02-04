const authService = require('../services/auth.service');

const register = async (req, res) => {
    const { firstName, lastName, email, phone, aadhaar, password } = req.body;

    if (!firstName || !lastName || !email || !phone || !aadhaar || !password) {
        return res.status(400).json({ success: false, message: "All fields are required" });
    }

    try {
        await authService.registerUser({ firstName, lastName, email, phone, aadhaar, password });
        res.status(201).json({
            success: true,
            message: "User registered successfully"
        });
    } catch (error) {
        if (error.message === "Email already exists") {
            return res.status(400).json({ success: false, message: error.message });
        }
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

const login = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    try {
        const data = await authService.loginUser(email, password);
        res.status(200).json({
            success: true,
            data: data
        });
    } catch (error) {
        if (error.message === "User not found") {
            return res.status(404).json({ success: false, message: error.message });
        }
        if (error.message === "Invalid password") {
            return res.status(401).json({ success: false, message: error.message });
        }
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

module.exports = { login, register };
