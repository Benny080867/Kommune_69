const pool = require("../db/db");

async function getLogsByIncident(req, res) {
  try {
    const [logs] = await pool.execute(
      `SELECT l.log_id, l.incident_id, l.user_id, u.full_name, l.action_text, l.created_at
       FROM action_logs l
       LEFT JOIN users u ON l.user_id = u.user_id
       WHERE l.incident_id = ?
       ORDER BY l.created_at DESC`,
      [req.params.incident_id]
    );

    return res.json(logs);
  } catch (error) {
    console.error("Get logs error:", error);
    return res.status(500).json({ message: "Kunne ikke hente logg" });
  }
}

async function createLog(req, res) {
  try {
    const { incident_id, action_text } = req.body;

    if (!incident_id || !action_text) {
      return res.status(400).json({ message: "incident_id og action_text er påkrevd" });
    }

    const [result] = await pool.execute(
      "INSERT INTO action_logs (incident_id, user_id, action_text) VALUES (?, ?, ?)",
      [incident_id, req.user.user_id, action_text]
    );

    return res.status(201).json({
      message: "Logg opprettet",
      log_id: result.insertId
    });
  } catch (error) {
    console.error("Create log error:", error);
    return res.status(500).json({ message: "Kunne ikke opprette logg" });
  }
}

module.exports = { getLogsByIncident, createLog };
