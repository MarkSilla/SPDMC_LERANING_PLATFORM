const router = require("express").Router();
const cloudinary = require("cloudinary").v2;
const ClinicHighlight = require("../models/ClinicHighlight");
const { auth, admin } = require("../middleware/auth");

const categories = [
  "Patient Stories",
  "Certificates",
  "Awards",
  "Milestones",
  "Clinic Events",
];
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
  const folder = "spdmc/clinic-highlights";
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
    const posts = await ClinicHighlight.find()
      .populate("createdBy", "name")
      .sort({ createdAt: -1 });
    res.json({ posts });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { title, description, category, images, eventDate } = req.body;
    if (![title, category].every((value) => String(value || "").trim())) {
      return res
        .status(400)
        .json({ message: "Title and category are required." });
    }
    if (!Array.isArray(images) || images.length < 1 || images.length > 7) {
      return res
        .status(400)
        .json({ message: "Upload between 1 and 7 images per highlight." });
    }
    if (!categories.includes(category)) {
      return res
        .status(400)
        .json({ message: "Choose a valid clinic highlight category." });
    }
    const validImages = images.every(
      (image) =>
        image &&
        /^https:\/\/res\.cloudinary\.com\//i.test(String(image.url || "")) &&
        String(image.publicId || "").trim() &&
        String(image.altText || "").trim(),
    );
    if (!validImages) {
      return res.status(400).json({
        message: "Each photo needs an uploaded image and description.",
      });
    }
    const post = await ClinicHighlight.create({
      title: title.trim(),
      description: String(description || "").trim(),
      category,
      images: images.map((image) => ({
        url: image.url,
        publicId: image.publicId,
        altText: String(image.altText).trim(),
      })),
      imageUrl: images[0].url,
      imagePublicId: images[0].publicId,
      altText: String(images[0].altText).trim(),
      eventDate: eventDate || null,
      published: req.body.published === true,
      createdBy: req.user.id,
    });
    const populatedPost = await post.populate("createdBy", "name");
    res.status(201).json({ post: populatedPost });
  } catch (error) {
    next(error);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const updates = {};
    for (const key of ["title", "description", "altText"]) {
      if (typeof req.body[key] === "string")
        updates[key] = req.body[key].trim();
    }
    if (
      typeof req.body.category === "string" &&
      categories.includes(req.body.category)
    ) {
      updates.category = req.body.category;
    }
    if (typeof req.body.eventDate === "string")
      updates.eventDate = req.body.eventDate || null;
    if (typeof req.body.published === "boolean")
      updates.published = req.body.published;
    const post = await ClinicHighlight.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true,
      },
    ).populate("createdBy", "name");
    if (!post)
      return res.status(404).json({ message: "Clinic highlight not found." });
    res.json({ post });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const post = await ClinicHighlight.findByIdAndDelete(req.params.id);
    if (!post)
      return res.status(404).json({ message: "Clinic highlight not found." });
    const imagePublicIds = post.images?.length
      ? post.images.map((image) => image.publicId)
      : [post.imagePublicId].filter(Boolean);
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
      await Promise.all(
        imagePublicIds.map((publicId) =>
          cloudinary.uploader.destroy(publicId, { resource_type: "image" }),
        ),
      );
    }
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
