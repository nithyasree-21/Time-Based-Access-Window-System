
const AccessWindow = require("../models/AccessWindow");
const AccessLog = require("../models/AccessLog");

// Check time-based access
const checkAccess = async (req, res) => {
    try {
        const userId = req.user._id;

        // Get the latest assigned access window
        const accessWindow = await AccessWindow.findOne({
            user: userId
        }).sort({ createdAt: -1 });

        // No access window assigned
        if (!accessWindow) {
            await AccessLog.create({
                user: userId,
                status: "DENIED",
                message: "No access window assigned"
            });

            return res.status(403).json({
                accessGranted: false,
                message: "Access denied. No access window assigned."
            });
        }

        // Use current server time
        const currentTime = new Date();

        // Check whether current time is within the window
        const isAllowed =
            currentTime >= accessWindow.startTime &&
            currentTime < accessWindow.endTime;

        if (!isAllowed) {
            const message =
                currentTime < accessWindow.startTime
                    ? "Access denied. Access period has not started."
                    : "Access denied. Access period has expired.";

            await AccessLog.create({
                user: userId,
                status: "DENIED",
                message
            });

            return res.status(403).json({
                accessGranted: false,
                message,
                currentTime,
                startTime: accessWindow.startTime,
                endTime: accessWindow.endTime
            });
        }

        // Record successful access
        await AccessLog.create({
            user: userId,
            status: "GRANTED",
            message: "Access granted successfully"
        });

        return res.status(200).json({
            accessGranted: true,
            message: "Access granted successfully",
            currentTime,
            startTime: accessWindow.startTime,
            endTime: accessWindow.endTime
        });

    } catch (error) {
        console.error("Access check error:", error.message);

        return res.status(500).json({
            message: "Server error while checking access"
        });
    }
};

module.exports = { checkAccess };
