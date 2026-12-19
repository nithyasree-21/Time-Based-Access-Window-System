
const express = require("express");
const router = express.Router();

const {
    register,
    login
} = require("../controllers/authController");

/**
 * @swagger
 * tags:
 *   - name: Authentication
 *     description: User and Admin authentication APIs
 */

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user or admin
 *     tags: [Authentication]
 *     description: Register a USER or ADMIN. ADMIN registration requires an adminKey.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 example: Jane Doe
 *               email:
 *                 type: string
 *                 example: user@example.com
 *               password:
 *                 type: string
 *                 example: your_password
 *               role:
 *                 type: string
 *                 enum: [USER, ADMIN]
 *                 example: USER
 *               adminKey:
 *                 type: string
 *                 description: Required for ADMIN registration
 *     responses:
 *       201:
 *         description: Registration successful
 *       400:
 *         description: Invalid or missing registration details
 *       500:
 *         description: Server error
 */
router.post("/register", register);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login user or admin
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: user@example.com
 *               password:
 *                 type: string
 *                 example: your_password
 *     responses:
 *       200:
 *         description: Login successful. Returns authentication details and JWT token.
 *       401:
 *         description: Invalid email or password
 *       500:
 *         description: Server error
 */
router.post("/login", login);

module.exports = router;
