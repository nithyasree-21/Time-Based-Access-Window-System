
const express = require("express");
const router = express.Router();

const {
    register,
    login
} = require("../controllers/authController");

// User and Admin Registration
router.post("/register", register);

// User and Admin Login
router.post("/login", login);

module.exports = router;
