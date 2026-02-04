const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chat.controller');
const authMiddleware = require('../middleware/auth.middleware');

router.post('/message', authMiddleware, chatController.sendMessage);

module.exports = router;
