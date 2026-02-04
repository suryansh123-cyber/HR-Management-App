const Leave = require('../models/leave.model');

const countLeavesByUserAndMonth = async (userId, month) => {
    try {
        return await Leave.countDocuments({ userId, month });
    } catch (err) {
        console.error("Error counting leaves:", err);
        throw err;
    }
};

const createLeave = async (userId, employeeId, employeeName, startDate, endDate, daysCount, month) => {
    try {
        const leave = new Leave({
            userId,
            employeeId,
            employeeName,
            startDate,
            endDate,
            daysCount,
            month,
            status: 'PENDING'
        });
        return await leave.save();
    } catch (err) {
        console.error("Error creating leave:", err);
        throw err;
    }
};

const getPendingLeaves = async () => {
    try {
        return await Leave.find({ status: 'PENDING' });
    } catch (err) {
        console.error("Error fetching pending leaves:", err);
        throw err;
    }
};

const approveLeave = async (leaveId) => {
    try {
        return await Leave.findByIdAndUpdate(
            leaveId,
            { status: 'APPROVED' },
            { new: true }
        );
    } catch (err) {
        console.error("Error approving leave:", err);
        throw err;
    }
};

const rejectLeave = async (leaveId) => {
    try {
        return await Leave.findByIdAndUpdate(
            leaveId,
            { status: 'REJECTED' },
            { new: true }
        );
    } catch (err) {
        console.error("Error rejecting leave:", err);
        throw err;
    }
};

const getEmployeeLeaves = async (userId) => {
    try {
        return await Leave.find({ userId }).sort({ createdAt: -1 });
    } catch (err) {
        console.error("Error fetching employee leaves:", err);
        throw err;
    }
};

module.exports = {
    countLeavesByUserAndMonth,
    createLeave,
    getPendingLeaves,
    approveLeave,
    rejectLeave,
    getEmployeeLeaves
};
