const router = require("express").Router();
const mongoose = require("mongoose");
const multer = require("multer");
const cloudinary = require("cloudinary").v2;
const { pipeline } = require("node:stream");
const Video = require("../models/Video");
const { auth, admin } = require("../middleware/auth");

const allowedVideoTypes = new Set([
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "video/x-m4v",
]);

const cloudinaryStorage = {
  _handleFile(req, file, callback) {
    let completed = false;
    const finish = (error, details) => {
      if (completed) return;
      completed = true;
      callback(error, details);
    };
    const stream = cloudinary.uploader.upload_stream(
      { resource_type: "video", folder: "spdmc/videos" },
      (error, result) => {
        if (error) return finish(error);
        finish(null, {
          filename: result.public_id,
          path: result.secure_url,
          size: result.bytes,
        });
      },
    );
    pipeline(file.stream, stream, (error) => {
      if (error) finish(error);
    });
  },
  _removeFile(req, file, callback) {
    if (!file.filename) return callback(null);
    cloudinary.uploader
      .destroy(file.filename, { resource_type: "video" })
      .then(() => callback(null), callback);
  },
};

const upload = multer({
  storage: cloudinaryStorage,
  limits: { fileSize: 200 * 1024 * 1024, files: 1, fields: 20, parts: 25 },
  fileFilter: (req, file, done) =>
    allowedVideoTypes.has(file.mimetype)
      ? done(null, true)
      : done(new Error("Please choose a video file.")),
});
const required = (body) =>
  ["title", "description", "category"].every((key) =>
    String(body[key] || "").trim(),
  );
const safeLink = (value) => {
  try {
    const u = new URL(value);
    return (
      u.protocol === "https:" &&
      (/(^|\.)youtube\.com$|(^|\.)youtu\.be$|(^|\.)facebook\.com$|(^|\.)fb\.watch$/.test(
        u.hostname,
      ) ||
        /\.(mp4|webm|mov|m4v)$/i.test(u.pathname))
    );
  } catch {
    return false;
  }
};
const hasCloudinaryCredentials = () =>
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET;
const configureCloudinary = (req, res, next) => {
  if (!hasCloudinaryCredentials()) {
    return res.status(503).json({
      message: "Video uploads need Cloudinary credentials.",
    });
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  next();
};
const removeCloudinaryVideo = (publicId) =>
  publicId
    ? cloudinary.uploader.destroy(publicId, { resource_type: "video" })
    : Promise.resolve();

router.use(auth, admin);
router.post("/upload-signature", configureCloudinary, (req, res) => {
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = "spdmc/videos";
  const signature = cloudinary.utils.api_sign_request(
    { folder, timestamp },
    process.env.CLOUDINARY_API_SECRET,
  );

  res.json({
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    folder,
    timestamp,
    signature,
  });
});

router.post("/", async (req, res) => {
  if (!required(req.body) || !safeLink(String(req.body.videoUrl || "")))
    return res.status(400).json({
      message:
        "Enter the title, description, category, and a valid HTTPS video link.",
    });
  const video = await Video.create({
    ...req.body,
    title: req.body.title.trim(),
    description: req.body.description.trim(),
    category: req.body.category.trim(),
    createdBy: req.user.id,
  });
  res.status(201).json({ video });
});
router.post(
  "/upload",
  configureCloudinary,
  upload.single("video"),
  async (req, res) => {
    if (!req.file)
      return res
        .status(400)
        .json({ message: "Choose a video file to upload." });
    if (!required(req.body))
    {
      await removeCloudinaryVideo(req.file.filename).catch((error) =>
        console.error("Could not clean up incomplete video upload:", error.message),
      );
      return res
        .status(400)
        .json({ message: "Title, description, and category are required." });
    }

    let video;
    try {
      video = await Video.create({
        title: req.body.title.trim(),
        description: req.body.description.trim(),
        category: req.body.category.trim(),
        videoUrl: req.file.path,
        orientation: req.body.orientation,
        published: req.body.published === "true",
        createdBy: req.user.id,
      });
    } catch (error) {
      await removeCloudinaryVideo(req.file.filename).catch((cleanupError) =>
        console.error("Could not clean up failed video upload:", cleanupError.message),
      );
      throw error;
    }
    res.status(201).json({ video });
  },
);
router.get("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id))
    return res.status(404).json({ message: "Video not found." });
  const video = await Video.findById(req.params.id).populate("createdBy", "name");
  if (!video) return res.status(404).json({ message: "Video not found." });
  res.json({ video });
});
router.patch("/:id", async (req, res) => {
  if (req.body.videoUrl && !safeLink(req.body.videoUrl))
    return res.status(400).json({ message: "Enter a valid HTTPS video link." });
  const video = await Video.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!video) return res.status(404).json({ message: "Video not found." });
  res.json({ video });
});
router.delete("/:id", async (req, res) => {
  const video = await Video.findByIdAndDelete(req.params.id);
  if (!video) return res.status(404).json({ message: "Video not found." });
  res.json({ ok: true });
});
module.exports = router;
