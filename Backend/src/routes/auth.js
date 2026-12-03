const router = require("express").Router();
const rateLimit = require("express-rate-limit");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) =>
    res.status(429).json({ message: "Too many login attempts. Please try again later." }),
});
const registerRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) =>
    res.status(429).json({ message: "Too many registration attempts. Please try again later." }),
});

router.post("/login", loginRateLimit, async (req, res) => {
  const body = req.body || {};
  const email = String(body.email || "")
      .trim()
      .toLowerCase(),
    password = String(body.password || "");
  if (!email || !password)
    return res
      .status(400)
      .json({ message: "Email and password are required." });
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.checkPassword(password)))
    return res.status(401).json({ message: "Email or password is incorrect." });
  const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, {
    expiresIn: "8h",
  });
  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
});
router.post("/register", registerRateLimit, async (req, res) => {
  if (process.env.ALLOW_PUBLIC_REGISTRATION !== "true") {
    return res.status(403).json({ message: "Public registration is disabled." });
  }

  const body = req.body || {};
  const name = String(body.name || "").trim(),
    email = String(body.email || "")
      .trim()
      .toLowerCase(),
    password = String(body.password || "");
  if (
    name.length < 2 ||
    name.length > 100 ||
    !/^\S+@\S+\.\S+$/.test(email) ||
    password.length < 10
  )
    return res.status(400).json({
      message:
        "Enter your name, a valid email, and a password with at least 10 characters.",
    });
  try {
    const user = await User.create({ name, email, password, role: "viewer" });
    const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, {
      expiresIn: "8h",
    });
    res.status(201).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    if (error.code === 11000)
      return res
        .status(409)
        .json({ message: "An account with this email already exists." });
    throw error;
  }
});
module.exports = router;
