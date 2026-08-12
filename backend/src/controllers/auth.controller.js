const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

async function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res
      .status(400)
      .json({ error: "Email dhe fjalëkalimi janë të detyrueshëm." });
  }

  try {
    const [rows] = await pool.query(
      "SELECT id, full_name, email, password_hash, role_id, is_active FROM users WHERE email = ?",
      [email],
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: "Email ose fjalëkalim i pasaktë." });
    }

    const user = rows[0];

    if (!user.is_active) {
      return res.status(403).json({ error: "Ky llogari është çaktivizuar." });
    }

    const passwordMatches = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatches) {
      return res.status(401).json({ error: "Email ose fjalëkalim i pasaktë." });
    }

    const token = jwt.sign(
      { userId: user.id, roleId: user.role_id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN },
    );

    res.json({
      token,
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        roleId: user.role_id,
      },
    });
  } catch (error) {
    console.error("Gabim gjatë login:", error.message);
    res.status(500).json({ error: "Gabim i brendshëm i serverit." });
  }
}

module.exports = { login };
