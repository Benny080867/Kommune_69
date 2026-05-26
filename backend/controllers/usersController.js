const pool = require("../db/db");

async function getUsers(req, res) {
  try {
    const [users] = await pool.execute(
      `SELECT u.user_id, u.full_name, u.email, u.active, r.role_name
       FROM users u
       LEFT JOIN roles r ON u.role_id = r.role_id
       ORDER BY u.full_name`
    );

    return res.json(users);
  } catch (error) {
    console.error("Get users error:", error);
    return res.status(500).json({ message: "Kunne ikke hente brukere" });
  }
}

async function getUserById(req, res) {
  try {
    const [users] = await pool.execute(
      `SELECT u.user_id, u.full_name, u.email, u.active, r.role_name
       FROM users u
       LEFT JOIN roles r ON u.role_id = r.role_id
       WHERE u.user_id = ?`,
      [req.params.id]
    );

    if (users.length === 0) {
      return res.status(404).json({ message: "Bruker ikke funnet" });
    }

    return res.json(users[0]);
  } catch (error) {
    console.error("Get user error:", error);
    return res.status(500).json({ message: "Kunne ikke hente bruker" });
  }
}

module.exports = { getUsers, getUserById };
