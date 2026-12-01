require("dotenv").config();
const express = require("express"),
  mongoose = require("mongoose"),
  cors = require("cors"),
  rateLimit = require("express-rate-limit");
const authRoutes = require("./routes/auth"),
  videoRoutes = require("./routes/videos"),
  adminVideoRoutes = require("./routes/adminVideos"),
  Message = require("./models/Message"),
  { auth, admin } = require("./middleware/auth");
const allowedOrigins = new Set([
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5174",
  ...(process.env.CLIENT_ORIGIN || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
]);
const app = express();
app.use(
  cors({
    origin: (origin, done) =>
      !origin || allowedOrigins.has(origin)
        ? done(null, true)
        : done(new Error("Origin is not allowed by CORS.")),
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));
app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api/auth", authRoutes);
app.use("/api/videos", videoRoutes);
app.use("/api/admin/videos", adminVideoRoutes);
app.get("/api/categories", async (req, res) =>
  res.json({
    categories: await require("./models/Category").find().sort({ name: 1 }),
  }),
);
app.post("/api/messages", async (req, res) => {
  const { name, email, message, phone } = req.body;
  if (!name || !email || !message)
    return res
      .status(400)
      .json({ message: "Name, email, and message are required." });
  await Message.create({ name, email, phone, message });
  res.status(201).json({ ok: true });
});
app.get("/api/admin/dashboard", auth, admin, async (req, res) => {
  const Video = require("./models/Video"),
    Category = require("./models/Category");
  const videos = await Video.find().sort({ createdAt: -1 });
  res.json({
    videos,
    stats: {
      totalVideos: videos.filter((v) => v.published).length,
      totalViews: videos.reduce((n, v) => n + v.views, 0),
      categories: await Category.countDocuments(),
    },
  });
});
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Server error." });
});
const port = process.env.PORT || 5000;
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() =>
    app.listen(port, () => console.log(`SPDMC API listening on ${port}`)),
  )
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });
