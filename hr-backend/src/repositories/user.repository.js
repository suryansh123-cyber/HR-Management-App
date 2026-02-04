const User = require('../models/user.model');

const findUserByEmail = async (email) => {
    try {
        const user = await User.findOne({ email });
        return user;
    } catch (err) {
        console.error("Error finding user:", err);
        throw err;
    }
};

const findUserById = async (userId) => {
    try {
        const user = await User.findOne({ id: userId });
        return user;
    } catch (err) {
        console.error("Error finding user by ID:", err);
        throw err;
    }
};

const updateUserOnboardingStatus = async (userId, status) => {
    try {
        const user = await User.findOneAndUpdate(
            { id: userId },
            { onboardingStatus: status },
            { new: true }
        );
        return user;
    } catch (err) {
        console.error("Error updating onboarding status:", err);
        throw err;
    }
};

const findAllEmployees = async () => {
    try {
        return await User.find({ role: 'EMPLOYEE' });
    } catch (err) {
        console.error("Error finding employees:", err);
        throw err;
    }
};

const deleteUserById = async (userId) => {
    try {
        return await User.findOneAndDelete({ id: userId });
    } catch (err) {
        console.error("Error deleting user:", err);
        throw err;
    }
};

const toggleFavourite = async (userId) => {
    try {
        const user = await User.findOne({ id: userId });
        if (!user) throw new Error("User not found");
        user.isFavourite = !user.isFavourite;
        return await user.save();
    } catch (err) {
        console.error("Error toggling favourite:", err);
        throw err;
    }
};

module.exports = { findUserByEmail, findUserById, updateUserOnboardingStatus, findAllEmployees, deleteUserById, toggleFavourite };
