const Task = require('../models/task.model');
const crypto = require('crypto');

const saveTask = async (taskData) => {
    try {
        const task = new Task({
            ...taskData,
            id: crypto.randomUUID()
        });
        return await task.save();
    } catch (err) {
        console.error("Error saving task:", err);
        throw err;
    }
};

const findTasksByAssignedTo = async (userId) => {
    try {
        return await Task.find({ assignedTo: userId }).sort({ createdAt: -1 });
    } catch (err) {
        console.error("Error finding tasks by user ID:", err);
        throw err;
    }
};

const findAllTasks = async () => {
    try {
        return await Task.find().sort({ createdAt: -1 });
    } catch (err) {
        console.error("Error finding all tasks:", err);
        throw err;
    }
};

const findTaskById = async (taskId) => {
    try {
        return await Task.findOne({ id: taskId });
    } catch (err) {
        console.error("Error finding task by ID:", err);
        throw err;
    }
};

const updateTaskStatus = async (taskId, status, completionDescription) => {
    try {
        const updateData = { status };
        if (status === 'COMPLETED') {
            updateData.completedAt = new Date();
            updateData.completionDescription = completionDescription;
        }
        return await Task.findOneAndUpdate(
            { id: taskId },
            { $set: updateData },
            { new: true }
        );
    } catch (err) {
        console.error("Error updating task status:", err);
        throw err;
    }
};

module.exports = {
    saveTask,
    findTasksByAssignedTo,
    findAllTasks,
    findTaskById,
    updateTaskStatus
};
