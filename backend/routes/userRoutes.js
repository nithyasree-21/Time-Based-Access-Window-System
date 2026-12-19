
const express = require("express");
const router = express.Router();

const { checkAccess } = require("../controllers/userController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

/**
 * @swagger
 * tags:
 *   - name: User
 *     description: User access verification APIs
 */

/**
 * @swagger
 * /api/user/check-access:
 *   get:
 *     summary: Check time-based user access
 *     tags: [User]
 *     security:
 *       - BearerAuth: []
 *     description: Checks whether the authenticated USER is currently within the assigned access window using server time.
 *     responses:
 *       200:
 *         description: Access check completed successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: USER role required or access denied
 *       500:
 *         description: Server error
 */
router.get(
    "/check-access",
    protect,
    authorizeRoles("USER"),
    checkAccess
);

module.exports = router;
