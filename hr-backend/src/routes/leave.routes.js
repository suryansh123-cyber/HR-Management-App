const express = require('express');
const router = express.Router();
const leaveController = require('../controllers/leave.controller');
const authMiddleware = require('../middleware/auth.middleware');

router.use(authMiddleware);

// Employee
router.post('/apply', leaveController.applyLeave);
router.get('/my', leaveController.getMyLeaves);
router.get('/status', leaveController.getLeaveStatus);

// Owner
router.get('/pending', leaveController.getPendingLeaves);
router.post('/:id/approve', leaveController.approveLeave);
router.post('/:id/reject', leaveController.rejectLeave);

module.exports = router;
