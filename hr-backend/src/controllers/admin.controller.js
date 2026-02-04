const userRepository = require('../repositories/user.repository');

const getAllEmployees = async (req, res) => {
    if (req.user.role !== 'OWNER') {
        return res.status(403).json({ success: false, message: "Unauthorized access" });
    }

    try {
        const employees = await userRepository.findAllEmployees();
        res.status(200).json({
            success: true,
            data: employees
        });
    } catch (error) {
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

const toggleFavourite = async (req, res) => {
    if (req.user.role !== 'OWNER') {
        return res.status(403).json({ success: false, message: "Unauthorized access" });
    }

    try {
        const user = await userRepository.toggleFavourite(req.params.id);
        res.status(200).json({
            success: true,
            data: user,
            message: user.isFavourite ? "Employee added to favorites" : "Employee removed from favorites"
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message || "Server Error" });
    }
};

const terminateEmployee = async (req, res) => {
    if (req.user.role !== 'OWNER') {
        return res.status(403).json({ success: false, message: "Unauthorized access" });
    }

    try {
        await userRepository.deleteUserById(req.params.id);
        res.status(200).json({
            success: true,
            message: "Employee terminated and data completely removed"
        });
    } catch (error) {
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

module.exports = {
    getAllEmployees,
    toggleFavourite,
    terminateEmployee
};
