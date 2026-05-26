const express = require("express");
const { getLogsByIncident, createLog } = require("../controllers/logsController");
const { verifyToken } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/:incident_id", verifyToken, getLogsByIncident);
router.post("/", verifyToken, createLog);

module.exports = router;
