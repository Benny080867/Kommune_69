const bcrypt = require("bcrypt");
const pool = require("../db/db");

async function createUser(req, res) {
  try {
    const fullName = req.body.full_name;
    const email = req.body.email ? req.body.email.trim().toLowerCase() : "";
    const password = req.body.password;
    const roleId = Number(req.body.role_id);
    const active = req.body.active === false ? 0 : 1;

    if (!fullName || !email || !password || !roleId) {
      return res.status(400).json({
        message: "full_name, email, password og role_id er paakrevd"
      });
    }

    if (![1, 2, 3].includes(roleId)) {
      return res.status(400).json({ message: "Ugyldig rolle" });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: "Passord maa ha minst 8 tegn" });
    }

    const [existingUsers] = await pool.execute(
      "SELECT user_id FROM users WHERE email = ?",
      [email]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({ message: "Bruker finnes allerede" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await pool.execute(
      `INSERT INTO users
       (full_name, email, password, role_id, active, must_change_password)
       VALUES (?, ?, ?, ?, ?, 1)`,
      [fullName, email, hashedPassword, roleId, active]
    );

    return res.status(201).json({
      message: "Bruker opprettet",
      user_id: result.insertId
    });
  } catch (error) {
    console.error("Create user error:", error);
    return res.status(500).json({ message: "Kunne ikke opprette bruker" });
  }
}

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

async function getAssignees(req, res) {
  try {
    const [users] = await pool.execute(
      `SELECT u.user_id, u.full_name, r.role_name
       FROM users u
       LEFT JOIN roles r ON u.role_id = r.role_id
       WHERE u.active = 1
       ORDER BY u.full_name`
    );

    return res.json(users);
  } catch (error) {
    console.error("Get assignees error:", error);
    return res.status(500).json({ message: "Kunne ikke hente ansvarlige" });
  }
}

module.exports = { createUser, getUsers, getUserById, getAssignees };
