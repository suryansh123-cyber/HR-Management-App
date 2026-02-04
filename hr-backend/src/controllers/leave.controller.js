const leaveService = require('../services/leave.service');

// EMPLOYEE: Apply for leave
const applyLeave = async (req, res) => {
    if (req.user.role !== 'EMPLOYEE') {
        return res.status(403).json({ success: false, message: "Only employees can apply for leave" });
    }

    try {
        const { startDate, endDate } = req.body;
        if (!startDate || !endDate) {
            return res.status(400).json({ success: false, message: "Start date and end date are required" });
        }
        const result = await leaveService.applyLeave(req.user.userId, startDate, endDate);
        res.status(201).json({
            success: true,
            message: "Leave request sent",
            remaining: result.remaining
        });
    } catch (error) {
        const knownErrors = [
            "User not found",
            "You cannot apply for leave in the past.",
            "End date cannot be before start date.",
            "Invalid date range (no business days selected)"
        ];

        if (knownErrors.includes(error.message) || error.message.includes("leaves") || error.message.includes("business days")) {
            return res.status(400).json({ success: false, message: error.message });
        }
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// OWNER: View pending leave requests
const getPendingLeaves = async (req, res) => {
    if (req.user.role !== 'OWNER') {
        return res.status(403).json({ success: false, message: "Unauthorized access" });
    }

    try {
        const leaves = await leaveService.getPendingLeaves();
        res.status(200).json({
            success: true,
            data: leaves
        });
    } catch (error) {
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// OWNER: Approve leave
const approveLeave = async (req, res) => {
    if (req.user.role !== 'OWNER') {
        return res.status(403).json({ success: false, message: "Unauthorized access" });
    }

    try {
        await leaveService.approveLeave(req.params.id);
        res.status(200).json({
            success: true,
            message: "Leave approved successfully"
        });
    } catch (error) {
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// OWNER: Reject leave
const rejectLeave = async (req, res) => {
    if (req.user.role !== 'OWNER') {
        return res.status(403).json({ success: false, message: "Unauthorized access" });
    }

    try {
        await leaveService.rejectLeave(req.params.id);
        res.status(200).json({
            success: true,
            message: "Leave rejected successfully"
        });
    } catch (error) {
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// EMPLOYEE: View own leave history
const getMyLeaves = async (req, res) => {
    if (req.user.role !== 'EMPLOYEE') {
        return res.status(403).json({ success: false, message: "Unauthorized access" });
    }

    try {
        const leaves = await leaveService.getHistory(req.user.userId);
        res.status(200).json({
            success: true,
            data: {
                leaves
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// EMPLOYEE: Get latest leave status
const getLeaveStatus = async (req, res) => {
    if (req.user.role !== 'EMPLOYEE') {
        return res.status(403).json({ success: false, message: "Unauthorized access" });
    }

    try {
        const leave = await leaveService.getLatestLeaveStatus(req.user.userId);
        res.status(200).json({
            success: true,
            data: leave
        });
    } catch (error) {
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

module.exports = {
    applyLeave,
    getPendingLeaves,
    approveLeave,
    rejectLeave,
    getMyLeaves,
    getLeaveStatus
};
