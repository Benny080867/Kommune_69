const pool = require("../db/db");

function incidentSelectSql(whereClause = "") {
  return `
    SELECT
      i.incident_id,
      i.title,
      i.description,
      i.category_id,
      c.category_name,
      i.criticality,
      i.status,
      i.created_by,
      creator.full_name AS created_by_name,
      i.assigned_to,
      assigned.full_name AS assigned_to_name,
      i.created_at,
      i.updated_at
    FROM incidents i
    LEFT JOIN categories c ON i.category_id = c.category_id
    LEFT JOIN users creator ON i.created_by = creator.user_id
    LEFT JOIN users assigned ON i.assigned_to = assigned.user_id
    ${whereClause}
  `;
}

async function getIncidents(req, res) {
  try {
    const [incidents] = await pool.execute(
      `${incidentSelectSql()} ORDER BY i.created_at DESC`
    );

    return res.json(incidents);
  } catch (error) {
    console.error("Get incidents error:", error);
    return res.status(500).json({ message: "Kunne ikke hente hendelser" });
  }
}

async function getCriticalIncidents(req, res) {
  try {
    const [incidents] = await pool.execute(
      `${incidentSelectSql("WHERE i.criticality >= ?")} ORDER BY i.criticality DESC`,
      [3]
    );

    return res.json(incidents);
  } catch (error) {
    console.error("Get critical incidents error:", error);
    return res.status(500).json({ message: "Kunne ikke hente kritiske hendelser" });
  }
}

async function getIncidentById(req, res) {
  try {
    const [incidents] = await pool.execute(
      `${incidentSelectSql("WHERE i.incident_id = ?")}`,
      [req.params.id]
    );

    if (incidents.length === 0) {
      return res.status(404).json({ message: "Hendelse ikke funnet" });
    }

    return res.json(incidents[0]);
  } catch (error) {
    console.error("Get incident error:", error);
    return res.status(500).json({ message: "Kunne ikke hente hendelse" });
  }
}

async function createIncident(req, res) {
  try {
    const { title, description, category_id, criticality, assigned_to } = req.body;

    if (!title || !description || !category_id || !criticality) {
      return res.status(400).json({
        message: "title, description, category_id og criticality er påkrevd"
      });
    }

    const [result] = await pool.execute(
      `INSERT INTO incidents
       (title, description, category_id, criticality, status, created_by, assigned_to)
       VALUES (?, ?, ?, ?, 'Open', ?, ?)`,
      [
        title,
        description,
        category_id,
        criticality,
        req.user.user_id,
        assigned_to || null
      ]
    );

    await pool.execute(
      "INSERT INTO action_logs (incident_id, user_id, action_text) VALUES (?, ?, ?)",
      [result.insertId, req.user.user_id, "Hendelse opprettet"]
    );

    return res.status(201).json({
      message: "Hendelse opprettet",
      incident_id: result.insertId
    });
  } catch (error) {
    console.error("Create incident error:", error);
    return res.status(500).json({ message: "Kunne ikke opprette hendelse" });
  }
}

async function updateIncidentStatus(req, res) {
  try {
    const { status } = req.body;
    const allowedStatuses = ["Open", "In Progress", "Resolved", "Closed"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Ugyldig status" });
    }

    const [result] = await pool.execute(
      "UPDATE incidents SET status = ? WHERE incident_id = ?",
      [status, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Hendelse ikke funnet" });
    }

    await pool.execute(
      "INSERT INTO action_logs (incident_id, user_id, action_text) VALUES (?, ?, ?)",
      [req.params.id, req.user.user_id, `Status endret til ${status}`]
    );

    return res.json({ message: "Status oppdatert" });
  } catch (error) {
    console.error("Update status error:", error);
    return res.status(500).json({ message: "Kunne ikke oppdatere status" });
  }
}

module.exports = {
  getIncidents,
  getCriticalIncidents,
  getIncidentById,
  createIncident,
  updateIncidentStatus
};
