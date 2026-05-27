const express = require("express");
const {
  getIncidents,
  getCriticalIncidents,
  getIncidentById,
  getIncidentStats,
  createIncident,
  updateIncidentStatus,
  updateIncidentAssignee
} = require("../controllers/incidentsController");
const { verifyToken } = require("../middleware/authMiddleware");
const { requireRole } = require("../middleware/roleMiddleware");

const router = express.Router();

router.get("/", verifyToken, requireRole([1, 2, 3]), getIncidents);
router.get("/critical", verifyToken, requireRole([1, 2, 3]), getCriticalIncidents);
router.get("/stats", verifyToken, requireRole([1]), getIncidentStats);
router.get("/:id", verifyToken, requireRole([1, 2, 3]), getIncidentById);
router.post("/", verifyToken, requireRole([2, 3]), createIncident);
router.put("/:id/status", verifyToken, requireRole([2, 3]), updateIncidentStatus);
router.put("/:id/assign", verifyToken, requireRole([2, 3]), updateIncidentAssignee);

module.exports = router;
