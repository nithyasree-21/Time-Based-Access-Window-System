
const express = require("express");
const router = express.Router();

const { checkAccess } = require("../controllers/userController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Check time-based access - USER only
router.get(
    "/check-access",
    protect,
    authorizeRoles("USER"),
    checkAccess
);

module.exports = router;
