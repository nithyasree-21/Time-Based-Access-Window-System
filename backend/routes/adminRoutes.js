
const express = require("express");
const router = express.Router();

const {
    assignAccessWindow,
    getAccessLogs
} = require("../controllers/adminController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

/**
 * @swagger
 * tags:
 *   - name: Admin
 *     description: Admin access management APIs
 */

/**
 * @swagger
 * /api/admin/access-window:
 *   post:
 *     summary: Assign access window to a user
 *     description: ADMIN only. Assigns a time-based access window to a user.
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userId:
 *                 type: string
 *                 example: 65f123456789abcdef123456
 *               startTime:
 *                 type: string
 *                 format: date-time
 *                 example: "2026-12-20T09:00:00.000Z"
 *               endTime:
 *                 type: string
 *                 format: date-time
 *                 example: "2026-12-20T17:00:00.000Z"
 *     responses:
 *       201:
 *         description: Access window assigned successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin access required
 *       500:
 *         description: Server error
 */
router.post(
    "/access-window",
    protect,
    authorizeRoles("ADMIN"),
    assignAccessWindow
);

/**
 * @swagger
 * /api/admin/access-logs:
 *   get:
 *     summary: View access logs
 *     description: ADMIN only. Retrieves user access logs.
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Access logs retrieved successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin access required
 *       500:
 *         description: Server error
 */
router.get(
    "/access-logs",
    protect,
    authorizeRoles("ADMIN"),
    getAccessLogs
);

module.exports = router;
