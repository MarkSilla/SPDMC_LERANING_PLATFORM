const router = require("express").Router();
const cloudinary = require("cloudinary").v2;
const GalleryPost = require("../models/GalleryPost");
const { auth, admin } = require("../middleware/auth");

router.use(auth, admin);

router.post("/upload-signature", (req, res) => {
  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    return res
      .status(503)
      .json({ message: "Image uploads need Cloudinary credentials." });
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = "spdmc/health-awareness";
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

router.get("/", async (req, res, next) => {
  try {
    const posts = await GalleryPost.find().sort({ createdAt: -1 });
    res.json({ posts });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { title, description, category, imageUrl, imagePublicId, altText } =
      req.body;
    if (
      ![title, category, imageUrl, imagePublicId, altText].every((value) =>
        String(value || "").trim(),
      )
    ) {
      return res
        .status(400)
        .json({
          message: "Title, category, image, and alt text are required.",
        });
    }
    if (!/^https:\/\/res\.cloudinary\.com\//i.test(imageUrl)) {
      return res
        .status(400)
        .json({
          message: "Choose an image uploaded to the clinic media library.",
        });
    }
    const post = await GalleryPost.create({
      title: title.trim(),
      description: String(description || "").trim(),
      category: category.trim(),
      imageUrl,
      imagePublicId,
      altText: altText.trim(),
      published: req.body.published === true,
      createdBy: req.user.id,
    });
    res.status(201).json({ post });
  } catch (error) {
    next(error);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const updates = {};
    for (const key of ["title", "description", "category", "altText"]) {
      if (typeof req.body[key] === "string")
        updates[key] = req.body[key].trim();
    }
    if (typeof req.body.published === "boolean")
      updates.published = req.body.published;
    const post = await GalleryPost.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!post)
      return res.status(404).json({ message: "Gallery post not found." });
    res.json({ post });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const post = await GalleryPost.findByIdAndDelete(req.params.id);
    if (!post)
      return res.status(404).json({ message: "Gallery post not found." });
    if (
      process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
    ) {
      cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
      });
      await cloudinary.uploader.destroy(post.imagePublicId, {
        resource_type: "image",
      });
    }
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
