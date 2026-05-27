const express = require("express");
const { getLogsByIncident, createLog } = require("../controllers/logsController");
const { verifyToken } = require("../middleware/authMiddleware");
const { requireRole } = require("../middleware/roleMiddleware");

const router = express.Router();

router.get("/:incident_id", verifyToken, requireRole([1, 2]), getLogsByIncident);
router.post("/", verifyToken, requireRole([2, 3]), createLog);

module.exports = router;
