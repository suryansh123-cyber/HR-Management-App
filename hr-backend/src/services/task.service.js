const taskRepository = require('../repositories/task.repository');

const assignTask = async (taskData) => {
    return await taskRepository.saveTask(taskData);
};

const getMyTasks = async (userId) => {
    return await taskRepository.findTasksByAssignedTo(userId);
};

const getAllTasks = async () => {
    return await taskRepository.findAllTasks();
};

const completeTask = async (taskId, completionDescription) => {
    return await taskRepository.updateTaskStatus(taskId, 'COMPLETED', completionDescription);
};

module.exports = {
    assignTask,
    getMyTasks,
    getAllTasks,
    completeTask
};
