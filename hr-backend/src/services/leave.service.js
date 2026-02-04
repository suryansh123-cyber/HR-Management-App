const leaveRepository = require('../repositories/leave.repository');
const userRepository = require('../repositories/user.repository');
const Leave = require('../models/leave.model');

const MAX_LEAVES_PER_MONTH = 3;

const countBusinessDays = (start, end) => {
    let count = 0;
    let curDate = new Date(start);
    while (curDate <= end) {
        const dayOfWeek = curDate.getDay();
        if (dayOfWeek !== 0 && dayOfWeek !== 6) count++;
        curDate.setDate(curDate.getDate() + 1);
    }
    return count;
};

const applyLeave = async (userId, startDate, endDate) => {
    const user = await userRepository.findUserById(userId);
    if (!user) {
        throw new Error("User not found");
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start < today) {
        throw new Error("You cannot apply for leave in the past.");
    }

    if (end < start) {
        throw new Error("End date cannot be before start date.");
    }

    const daysRequested = countBusinessDays(start, end);

    if (daysRequested <= 0) {
        throw new Error("Invalid date range (no business days selected)");
    }

    const month = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}`;

    const leaves = await Leave.find({ userId: user._id, month });
    const currentCount = leaves.reduce((sum, leave) => sum + (leave.daysCount || 0), 0);

    if (!user.isFavourite && currentCount + daysRequested > MAX_LEAVES_PER_MONTH) {
        if (currentCount >= MAX_LEAVES_PER_MONTH) {
            throw new Error("You have used all your leaves for this month. If you want more leaves then you can mail to the owner.");
        }
        throw new Error(`You can only apply for ${MAX_LEAVES_PER_MONTH - currentCount} more business days this month. If you need more, please mail the owner.`);
    }

    const leave = await leaveRepository.createLeave(user._id, user.id, user.name, start, end, daysRequested, month);
    return {
        leave,
        remaining: MAX_LEAVES_PER_MONTH - (currentCount + daysRequested)
    };
};

const getPendingLeaves = async () => {
    const leaves = await leaveRepository.getPendingLeaves();
    const leavesWithRemaining = await Promise.all(leaves.map(async (leave) => {
        const remaining = await getRemainingLeaves(leave.userId, leave.month);
        return {
            ...leave.toObject(),
            remaining
        };
    }));
    return leavesWithRemaining;
};

const approveLeave = async (leaveId) => {
    return await leaveRepository.approveLeave(leaveId);
};

const rejectLeave = async (leaveId) => {
    return await leaveRepository.rejectLeave(leaveId);
};

const getRemainingLeaves = async (userId, month) => {
    const leaves = await Leave.find({ userId, month });
    const taken = leaves.reduce((sum, leave) => sum + (leave.daysCount || 0), 0);
    return Math.max(0, MAX_LEAVES_PER_MONTH - taken);
};

const getLatestLeaveStatus = async (userId) => {
    const user = await userRepository.findUserById(userId);
    if (!user) {
        throw new Error("User not found");
    }
    const leaves = await leaveRepository.getEmployeeLeaves(user._id);
    if (leaves.length > 0) {
        const latestLeave = leaves[0];
        const remaining = await getRemainingLeaves(user._id, latestLeave.month);
        return {
            ...latestLeave.toObject(),
            remaining
        };
    }
    return null;
};

const getHistory = async (userId) => {
    const user = await userRepository.findUserById(userId);
    if (!user) {
        throw new Error("User not found");
    }
    return await leaveRepository.getEmployeeLeaves(user._id);
};

module.exports = {
    applyLeave,
    getPendingLeaves,
    approveLeave,
    rejectLeave,
    getLatestLeaveStatus,
    getHistory
};
