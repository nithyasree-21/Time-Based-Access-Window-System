
const User = require("../models/User");
const AccessWindow = require("../models/AccessWindow");
const AccessLog = require("../models/AccessLog");

// Assign access window to a user
const assignAccessWindow = async (req, res) => {
    try {
        const { userId, startTime, endTime } = req.body;

        if (!userId || !startTime || !endTime) {
            return res.status(400).json({
                message: "Please provide userId, startTime and endTime"
            });
        }

        const start = new Date(startTime);
        const end = new Date(endTime);

        if (
            Number.isNaN(start.getTime()) ||
            Number.isNaN(end.getTime())
        ) {
            return res.status(400).json({
                message: "Invalid date format"
            });
        }

        if (start >= end) {
            return res.status(400).json({
                message: "End time must be after start time"
            });
        }

        const user = await User.findById(userId);

        if (!user || user.role !== "USER") {
            return res.status(404).json({
                message: "USER account not found"
            });
        }

        const accessWindow = await AccessWindow.create({
            user: userId,
            startTime: start,
            endTime: end,
            assignedBy: req.user._id
        });

        return res.status(201).json({
            message: "Access window assigned successfully",
            accessWindow
        });

    } catch (error) {
        console.error("Assign access error:", error.message);

        return res.status(500).json({
            message: "Server error while assigning access"
        });
    }
};

// View all access logs
const getAccessLogs = async (req, res) => {
    try {
        const logs = await AccessLog.find()
            .populate("user", "name email role")
            .sort({ accessTime: -1 });

        return res.status(200).json({
            count: logs.length,
            logs
        });

    } catch (error) {
        console.error("Access logs error:", error.message);

        return res.status(500).json({
            message: "Server error while retrieving access logs"
        });
    }
};

module.exports = {
    assignAccessWindow,
    getAccessLogs
};
