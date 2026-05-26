const express = require("express");
const {
  getIncidents,
  getCriticalIncidents,
  getIncidentById,
  createIncident,
  updateIncidentStatus
} = require("../controllers/incidentsController");
const { verifyToken } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", verifyToken, getIncidents);
router.get("/critical", verifyToken, getCriticalIncidents);
router.get("/:id", verifyToken, getIncidentById);
router.post("/", verifyToken, createIncident);
router.put("/:id/status", verifyToken, updateIncidentStatus);

module.exports = router;
