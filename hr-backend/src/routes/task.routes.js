const express = require('express');
const router = express.Router();
const taskController = require('../controllers/task.controller');
const authMiddleware = require('../middleware/auth.middleware');

router.use(authMiddleware);

router.post('/assign', taskController.assignTask);
router.get('/my', taskController.getMyTasks);
router.get('/all', taskController.getAllTasks);
router.patch('/:taskId/complete', taskController.completeTask);

module.exports = router;
