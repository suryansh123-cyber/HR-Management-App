const leaveService = require('../services/leave.service');

exports.sendMessage = async (req, res) => {
    const { message } = req.body;

    const cleanMessage = (message || "").toLowerCase().replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '').trim();

    // Direct Intent Handling
    if (cleanMessage.includes("apply leave") || cleanMessage.includes("apply for leave")) {
        if (req.user.role !== 'EMPLOYEE') {
            return res.json({
                success: true,
                data: {
                    reply: "Only employees can apply for leave.",
                    quickActions: []
                }
            });
        }

        // The frontend handles the date choosing flow, so we just guide user if they type manually
        return res.json({
            success: true,
            data: {
                reply: "I can help you with that. Please click the 'Apply Leave' button to start the process.",
                quickActions: ["Apply Leave"]
            }
        });
    }

    if (cleanMessage === "my leaves") {
        return res.json({
            success: true,
            data: {
                reply: "Retrieving your leave history...",
                quickActions: ["My Leaves"]
            }
        });
    }

    if (cleanMessage === "pending leaves") {
        return res.json({
            success: true,
            data: {
                reply: "Checking pending leave requests...",
                quickActions: ["Pending Leaves"]
            }
        });
    }

    res.json({
        success: true,
        data: {
            reply: `Hello ${req.user.name}, I am your HR Assistant. How can I help you today?`,
            quickActions: req.user.role === 'EMPLOYEE' ? ["Apply Leave", "My Leaves", "Help"] : ["Documents", "Pending Leaves", "Manage Employees"]
        }
    });
};
