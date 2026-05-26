const express = require("express");
const { getUsers, getUserById } = require("../controllers/usersController");
const { verifyToken } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", verifyToken, getUsers);
router.get("/:id", verifyToken, getUserById);

module.exports = router;
