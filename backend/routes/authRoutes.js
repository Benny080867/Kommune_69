const express = require("express");
const { register, login, changePassword } = require("../controllers/authController");
const { verifyToken } = require("../middleware/authMiddleware");
const { requireRole } = require("../middleware/roleMiddleware");

const router = express.Router();

router.post("/register", verifyToken, requireRole([2]), register);
router.post("/login", login);
router.post("/change-password", verifyToken, changePassword);

module.exports = router;
