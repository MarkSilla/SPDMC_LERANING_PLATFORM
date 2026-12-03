const jwt = require("jsonwebtoken");
const User = require("../models/User");
exports.auth = async (req, res, next) => {
  const token = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!token) return res.status(401).json({ message: "Please sign in to continue." });

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: "Please sign in to continue." });
  }

  try {
    req.user = await User.findById(payload.sub);
    if (!req.user) return res.status(401).json({ message: "Please sign in to continue." });
    return next();
  } catch (error) {
    return next(error);
  }
};
exports.admin = (req, res, next) =>
  req.user?.role === "admin"
    ? next()
    : res.status(403).json({ message: "Admin access required." });
