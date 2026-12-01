const router = require("express").Router();
const multer = require("multer");
const cloudinary = require("cloudinary").v2;
const Video = require("../models/Video");
const { auth, admin } = require("../middleware/auth");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 200 * 1024 * 1024 },
  fileFilter: (req, file, done) =>
    file.mimetype.startsWith("video/")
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
const uploadCloud = (file) =>
  new Promise((resolve, reject) =>
    cloudinary.uploader
      .upload_stream(
        { resource_type: "video", folder: "spdmc/videos" },
        (err, result) => (err ? reject(err) : resolve(result)),
      )
      .end(file.buffer),
  );

router.use(auth, admin);
router.post("/upload-signature", (req, res) => {
  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    return res.status(503).json({
      message: "Video uploads need Cloudinary credentials.",
    });
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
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
  (req, res, next) => {
    if (
      !process.env.CLOUDINARY_CLOUD_NAME ||
      !process.env.CLOUDINARY_API_KEY ||
      !process.env.CLOUDINARY_API_SECRET
    )
      return res.status(503).json({
        message:
          "Video uploads need Cloudinary credentials. You can still add a YouTube or Facebook link.",
      });
    next();
  },
  upload.single("video"),
  async (req, res) => {
    if (!req.file)
      return res
        .status(400)
        .json({ message: "Choose a video file to upload." });
    if (!required(req.body))
      return res
        .status(400)
        .json({ message: "Title, description, and category are required." });
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
    const result = await uploadCloud(req.file);
    const video = await Video.create({
      title: req.body.title.trim(),
      description: req.body.description.trim(),
      category: req.body.category.trim(),
      videoUrl: result.secure_url,
      published: req.body.published === "true",
      createdBy: req.user.id,
    });
    res.status(201).json({ video });
  },
);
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
