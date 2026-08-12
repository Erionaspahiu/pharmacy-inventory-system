const jwt = require("jsonwebtoken");

function authenticate(req, res, next) {
  const authHeader = req.headers["authorization"];

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res
      .status(401)
      .json({ error: "Token mungon. Kyçu për të vazhduar." });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { userId, roleId }
    next();
  } catch (error) {
    return res.status(401).json({ error: "Token i pavlefshëm ose i skaduar." });
  }
}

module.exports = authenticate;
