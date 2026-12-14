
const express = require("express");
const router = express.Router();

const {
    assignAccessWindow,
    getAccessLogs
} = require("../controllers/adminController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Assign access window - ADMIN only
router.post(
    "/access-window",
    protect,
    authorizeRoles("ADMIN"),
    assignAccessWindow
);

// View access logs - ADMIN only
router.get(
    "/access-logs",
    protect,
    authorizeRoles("ADMIN"),
    getAccessLogs
);

module.exports = router;
