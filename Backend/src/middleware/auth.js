const jwt = require("jsonwebtoken");
const User = require("../models/User");
exports.auth = async (req, res, next) => {
  try {
    const token = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
    if (!token) throw new Error();
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(payload.sub);
    if (!req.user) throw new Error();
    next();
  } catch {
    return res.status(401).json({ message: "Please sign in to continue." });
  }
};
exports.admin = (req, res, next) =>
  req.user?.role === "admin"
    ? next()
    : res.status(403).json({ message: "Admin access required." });
