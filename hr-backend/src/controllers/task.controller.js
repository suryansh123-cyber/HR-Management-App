const taskService = require('../services/task.service');

exports.assignTask = async (req, res) => {
    try {
        if (req.user.role !== 'OWNER') {
            return res.status(403).json({ success: false, message: 'Only owners can assign tasks' });
        }

        const taskData = {
            ...req.body,
            assignedBy: req.user.userId
        };

        const task = await taskService.assignTask(taskData);
        res.status(201).json({ success: true, data: task });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message || 'Failed to assign task' });
    }
};

exports.getMyTasks = async (req, res) => {
    try {
        const tasks = await taskService.getMyTasks(req.user.userId);
        res.json({ success: true, data: tasks });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch tasks' });
    }
};

exports.getAllTasks = async (req, res) => {
    try {
        if (req.user.role !== 'OWNER') {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }
        const tasks = await taskService.getAllTasks();
        res.json({ success: true, data: tasks });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch all tasks' });
    }
};

exports.completeTask = async (req, res) => {
    try {
        const { taskId } = req.params;
        const { completionDescription } = req.body;
        const task = await taskService.completeTask(taskId, completionDescription);
        res.json({ success: true, data: task });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to complete task' });
    }
};
