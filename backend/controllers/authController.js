const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const pool = require("../db/db");

async function register(req, res) {
  try {
    const { full_name, password, role_id } = req.body;
    const email = req.body.email ? req.body.email.trim().toLowerCase() : "";

    if (!full_name || !email || !password) {
      return res.status(400).json({ message: "full_name, email og password er paakrevd" });
    }

    const [existingUsers] = await pool.execute(
      "SELECT user_id FROM users WHERE email = ?",
      [email]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({ message: "Bruker finnes allerede" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const userRole = role_id || 3;

    const [result] = await pool.execute(
      `INSERT INTO users
       (full_name, email, password, role_id, active, must_change_password)
       VALUES (?, ?, ?, ?, 1, 1)`,
      [full_name, email, hashedPassword, userRole]
    );

    return res.status(201).json({
      message: "Bruker opprettet",
      user_id: result.insertId
    });
  } catch (error) {
    console.error("Register error:", error);
    return res.status(500).json({ message: "Serverfeil ved registrering" });
  }
}

async function login(req, res) {
  try {
    const email = req.body.email ? req.body.email.trim().toLowerCase() : "";
    const { password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "email og password er paakrevd" });
    }

    const [users] = await pool.execute(
      `SELECT user_id, full_name, email, password, role_id, active, must_change_password
       FROM users
       WHERE LOWER(TRIM(email)) = ?`,
      [email]
    );

    if (users.length === 0 || Number(users[0].active) !== 1) {
      console.error("Login rejected:", {
        reason: users.length === 0 ? "USER_NOT_FOUND" : "USER_INACTIVE",
        email,
        active: users[0] ? users[0].active : null
      });
      return res.status(401).json({ message: "Feil email eller passord" });
    }

    const user = users[0];
    const passwordMatches = await bcrypt.compare(password, user.password);

    if (!passwordMatches) {
      console.error("Login rejected:", {
        reason: "PASSWORD_MISMATCH",
        email,
        user_id: user.user_id,
        hash_prefix: user.password ? user.password.slice(0, 4) : null,
        hash_length: user.password ? user.password.length : 0
      });
      return res.status(401).json({ message: "Feil email eller passord" });
    }

    const token = jwt.sign(
      {
        user_id: user.user_id,
        full_name: user.full_name,
        email: user.email,
        role_id: user.role_id
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "1h" }
    );

    return res.json({
      message: "Innlogging vellykket",
      token,
      user: {
        user_id: user.user_id,
        full_name: user.full_name,
        email: user.email,
        role_id: user.role_id,
        must_change_password: Number(user.must_change_password) === 1
      }
    });
  } catch (error) {
    console.error("Login error:", error);
    if (error.code === "ETIMEDOUT" || error.code === "ECONNREFUSED" || error.code === "ER_ACCESS_DENIED_ERROR") {
      return res.status(503).json({
        message: "Kunne ikke koble til databasen",
        error: error.code
      });
    }

    return res.status(500).json({ message: "Serverfeil ved innlogging" });
  }
}

async function changePassword(req, res) {
  try {
    const { current_password, new_password } = req.body;

    if (!current_password || !new_password) {
      return res.status(400).json({ message: "current_password og new_password er paakrevd" });
    }

    if (new_password.length < 8) {
      return res.status(400).json({ message: "Nytt passord maa ha minst 8 tegn" });
    }

    const [users] = await pool.execute(
      "SELECT user_id, password FROM users WHERE user_id = ? AND active = 1",
      [req.user.user_id]
    );

    if (users.length === 0) {
      return res.status(404).json({ message: "Bruker ikke funnet" });
    }

    const passwordMatches = await bcrypt.compare(current_password, users[0].password);

    if (!passwordMatches) {
      return res.status(401).json({ message: "Naaerende passord er feil" });
    }

    const hashedPassword = await bcrypt.hash(new_password, 10);

    await pool.execute(
      "UPDATE users SET password = ?, must_change_password = 0 WHERE user_id = ?",
      [hashedPassword, req.user.user_id]
    );

    return res.json({ message: "Passord oppdatert" });
  } catch (error) {
    console.error("Change password error:", error);
    return res.status(500).json({ message: "Kunne ikke endre passord" });
  }
}

module.exports = { register, login, changePassword };
