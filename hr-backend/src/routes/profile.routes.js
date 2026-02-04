const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth.middleware');
const userRepository = require('../repositories/user.repository');

router.get('/', authMiddleware, async (req, res) => {
    try {
        const user = await userRepository.findUserById(req.user.userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        res.json({
            success: true,
            data: {
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    onboardingStatus: user.onboardingStatus
                }
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
});

module.exports = router;
