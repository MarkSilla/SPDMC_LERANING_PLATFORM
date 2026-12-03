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
const Video = require("./models/Video");
const Category = require("./models/Category");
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
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) =>
      res.status(429).json({ message: "Too many requests. Please try again later." }),
  }),
);

// Health Check
app.get("/api/health", (req, res) => {
  const databaseReady = mongoose.connection.readyState === 1;

  res.status(databaseReady ? 200 : 503).json({
    ok: databaseReady,
    status: databaseReady ? "ready" : "unavailable",
    database: databaseReady ? "connected" : "disconnected",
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
    const categories = await Category.find().sort({ name: 1 });

    res.json({ categories });
  } catch (error) {
    next(error);
  }
});

// Messages Route
const messageRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) =>
    res.status(429).json({
      message: "Too many messages submitted. Please try again later.",
    }),
});

app.post("/api/messages", messageRateLimit, async (req, res, next) => {
  try {
    const body = req.body || {};
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";

    if (
      name.length < 2 ||
      name.length > 100 ||
      email.length > 254 ||
      !/^\S+@\S+\.\S+$/.test(email) ||
      message.length < 1 ||
      message.length > 2000 ||
      phone.length > 30
    ) {
      return res.status(400).json({
        message: "Enter a valid name, email, and message. Keep the message under 2,000 characters.",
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
    const requestedPage = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
    const [totalItems, publishedVideos, categories, viewTotals] = await Promise.all([
      Video.countDocuments(),
      Video.countDocuments({ published: true }),
      Category.countDocuments(),
      Video.aggregate([
        { $group: { _id: null, totalViews: { $sum: { $ifNull: ["$views", 0] } } } },
      ]),
    ]);
    const totalPages = Math.max(1, Math.ceil(totalItems / limit));
    const page = Math.min(requestedPage, totalPages);
    const videos = await Video.find()
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    res.json({
      videos,
      stats: {
        totalVideos: publishedVideos,
        totalViews: viewTotals[0]?.totalViews || 0,
        categories,
      },
      pagination: { page, limit, totalItems, totalPages },
    });
  } catch (error) {
    next(error);
  }
});

// Admin analytics are aggregated in MongoDB so the dashboard does not need every video.
app.get("/api/admin/analytics", auth, admin, async (req, res, next) => {
  try {
    const [summaryRows, categories, topVideos] = await Promise.all([
      Video.aggregate([
        { $match: { published: true } },
        {
          $group: {
            _id: null,
            publishedVideos: { $sum: 1 },
            totalViews: { $sum: { $ifNull: ["$views", 0] } },
          },
        },
      ]),
      Video.aggregate([
        { $match: { published: true } },
        {
          $group: {
            _id: { $ifNull: ["$category", "Uncategorized"] },
            videos: { $sum: 1 },
            views: { $sum: { $ifNull: ["$views", 0] } },
          },
        },
        { $sort: { views: -1, _id: 1 } },
        { $project: { _id: 0, name: "$_id", videos: 1, views: 1 } },
      ]),
      Video.find({ published: true })
        .sort({ views: -1, createdAt: -1 })
        .limit(5)
        .select("title category views")
        .lean(),
    ]);

    const summary = summaryRows[0] || { publishedVideos: 0, totalViews: 0 };
    res.json({
      stats: {
        publishedVideos: summary.publishedVideos,
        totalViews: summary.totalViews,
        averageViews: summary.publishedVideos
          ? Math.round(summary.totalViews / summary.publishedVideos)
          : 0,
      },
      categories,
      topVideos,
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
  if (res.headersSent) return next(err);

  let status = Number(err.status || err.statusCode || 500);
  let message = "Server error.";

  if (err.type === "entity.parse.failed") {
    status = 400;
    message = "Invalid JSON request body.";
  } else if (err.type === "entity.too.large" || err.code === "LIMIT_FILE_SIZE") {
    status = 413;
    message = "The uploaded request or file is too large.";
  } else if (err.name === "MulterError" || err.message === "Please choose a video file.") {
    status = 400;
    message = err.message || "Invalid upload.";
  } else if (err.name === "ValidationError" || err.name === "CastError") {
    status = 400;
    message = "The submitted data is invalid.";
  } else if (err.code === 11000) {
    status = 409;
    message = "A record with that value already exists.";
  } else if (err.message === "Origin is not allowed by CORS.") {
    status = 403;
    message = "This origin is not allowed.";
  } else if (["MongooseServerSelectionError", "MongoNetworkError"].includes(err.name)) {
    status = 503;
    message = "The database is temporarily unavailable.";
  } else if (Number.isInteger(err.http_code)) {
    status = 502;
    message = "The media service could not complete the request.";
  } else if (status >= 400 && status < 500) {
    message = err.message || "The request could not be completed.";
  } else {
    status = 500;
  }

  if (status >= 500) console.error("Server Error:", err);
  else console.warn(`Request rejected (${status}):`, err.message);

  res.status(status).json({ message });
});

// Server Configuration
const rawPort = Number(process.env.PORT || 5000);
const PORT = Number.isInteger(rawPort) && rawPort > 0 && rawPort <= 65535 ? rawPort : null;

function validateEnvironment() {
  const missing = ["MONGODB_URI", "JWT_SECRET"].filter(
    (key) => !process.env[key]?.trim(),
  );
  if (missing.length) {
    throw new Error(`Missing required environment variables: ${missing.join(", ")}.`);
  }
  if (process.env.JWT_SECRET.trim().length < 32) {
    throw new Error("JWT_SECRET must contain at least 32 characters.");
  }
  if (!PORT) throw new Error("PORT must be an integer between 1 and 65535.");

  const trustProxyHops = Number(process.env.TRUST_PROXY_HOPS || 0);
  if (!Number.isInteger(trustProxyHops) || trustProxyHops < 0 || trustProxyHops > 10) {
    throw new Error("TRUST_PROXY_HOPS must be an integer between 0 and 10.");
  }
  app.set("trust proxy", trustProxyHops);
}

// MongoDB Connection
let httpServer;
let shuttingDown = false;

async function startServer() {
  validateEnvironment();
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("MongoDB connected successfully");
  httpServer = app.listen(PORT, () => {
    console.log(`SPDMC API listening on port ${PORT}`);
  });
}

async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`${signal} received; shutting down gracefully.`);

  const timeout = setTimeout(() => {
    console.error("Graceful shutdown timed out.");
    process.exit(1);
  }, 10_000);
  timeout.unref();

  try {
    if (httpServer) {
      await new Promise((resolve, reject) =>
        httpServer.close((error) => (error ? reject(error) : resolve())),
      );
    }
    await mongoose.disconnect();
  } catch (error) {
    console.error("Error during shutdown:", error);
    process.exitCode = 1;
  } finally {
    clearTimeout(timeout);
  }
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));

startServer().catch(async (error) => {
  console.error("Server startup failed:", error.message);
  await mongoose.disconnect().catch(() => {});
  process.exitCode = 1;
});
