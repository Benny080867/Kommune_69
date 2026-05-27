const express = require("express");
const { createUser, getUsers, getUserById, getAssignees } = require("../controllers/usersController");
const { verifyToken } = require("../middleware/authMiddleware");
const { requireRole } = require("../middleware/roleMiddleware");

const router = express.Router();

router.get("/assignees", verifyToken, requireRole([2, 3]), getAssignees);
router.post("/", verifyToken, requireRole([2]), createUser);
router.get("/", verifyToken, requireRole([1]), getUsers);
router.get("/:id", verifyToken, requireRole([1]), getUserById);

module.exports = router;
