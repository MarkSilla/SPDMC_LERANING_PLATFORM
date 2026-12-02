require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const authRoutes = require("./routes/auth");
const videoRoutes = require("./routes/videos");
const adminVideoRoutes = require("./routes/adminVideos");
const galleryRoutes = require("./routes/gallery");
const adminGalleryRoutes = require("./routes/adminGallery");
const highlightRoutes = require("./routes/highlights");
const adminHighlightRoutes = require("./routes/adminHighlights");

const Message = require("./models/Message");
const { auth, admin } = require("./middleware/auth");

const app = express();

// CORS Configuration
const allowedOrigins = new Set([
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5174",
  "https://spdmc-leraning-platform-staff.vercel.app",
  "https://spdmc-leraning-platform.vercel.app",

  ...(process.env.CLIENT_ORIGIN || "")
    .split(",")
    .map((s) => s.trim().replace(/\/$/, ""))
    .filter(Boolean),
]);

app.use(
  cors({
    origin: (origin, done) => {
      const normalizedOrigin = origin?.replace(/\/$/, "");

      if (!origin || allowedOrigins.has(normalizedOrigin)) {
        return done(null, true);
      }

      return done(new Error("Origin is not allowed by CORS."));
    },
  }),
);

app.use(express.json({ limit: "1mb" }));

// Root Route
app.get("/", (req, res) => {
  res.status(200).json({
    message: "SPDMC Learning Platform API is running!",
    status: "OK",
  });
});

// Rate Limiting
app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
  }),
);

// Health Check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    ok: true,
    message: "SPDMC API is healthy",
  });
});

// Authentication Routes
app.use("/api/auth", authRoutes);

// Video Routes
app.use("/api/videos", videoRoutes);

// Admin Video Routes
app.use("/api/admin/videos", adminVideoRoutes);

// Public health awareness gallery and staff management routes
app.use("/api/gallery", galleryRoutes);
app.use("/api/admin/gallery", adminGalleryRoutes);
app.use("/api/highlights", highlightRoutes);
app.use("/api/admin/highlights", adminHighlightRoutes);

// Categories Route
app.get("/api/categories", async (req, res, next) => {
  try {
    const Category = require("./models/Category");

    const categories = await Category.find().sort({ name: 1 });

    res.json({ categories });
  } catch (error) {
    next(error);
  }
});

// Messages Route
app.post("/api/messages", async (req, res, next) => {
  try {
    const { name, email, message, phone } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({
        message: "Name, email, and message are required.",
      });
    }

    await Message.create({
      name,
      email,
      phone,
      message,
    });

    res.status(201).json({
      ok: true,
      message: "Message submitted successfully.",
    });
  } catch (error) {
    next(error);
  }
});

// Admin Dashboard Route
app.get("/api/admin/dashboard", auth, admin, async (req, res, next) => {
  try {
    const Video = require("./models/Video");
    const Category = require("./models/Category");

    const videos = await Video.find().sort({ createdAt: -1 });

    res.json({
      videos,
      stats: {
        totalVideos: videos.filter((v) => v.published).length,
        totalViews: videos.reduce((n, v) => n + v.views, 0),
        categories: await Category.countDocuments(),
      },
    });
  } catch (error) {
    next(error);
  }
});

// 404 Handler for Unknown API Routes
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found.",
    path: req.originalUrl,
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("Server Error:", err);

  res.status(500).json({
    message: "Server error.",
  });
});

// Server Configuration
const PORT = process.env.PORT || 5000;

// MongoDB Connection
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB connected successfully");

    app.listen(PORT, () => {
      console.log(`SPDMC API listening on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });
