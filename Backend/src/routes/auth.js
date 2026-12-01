const router = require("express").Router();
const jwt = require("jsonwebtoken");
const User = require("../models/User");
router.post("/login", async (req, res) => {
  const email = String(req.body.email || "")
      .trim()
      .toLowerCase(),
    password = String(req.body.password || "");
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
module.exports = router;
router.post("/register", async (req, res) => {
  const name = String(req.body.name || "").trim(),
    email = String(req.body.email || "")
      .trim()
      .toLowerCase(),
    password = String(req.body.password || "");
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
