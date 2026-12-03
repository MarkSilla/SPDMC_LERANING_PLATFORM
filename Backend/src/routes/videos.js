const router = require("express").Router();
const Video = require("../models/Video");
const Category = require("../models/Category");
const { auth, admin } = require("../middleware/auth");
router.get("/", async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 20, 100),
    filter = { published: true };
  if (req.query.category) filter.category = req.query.category;
  const videos = await Video.find(filter).sort({ createdAt: -1 }).limit(limit);
  res.json({ videos });
});
router.get("/meta/categories", async (req, res) =>
  res.json({ categories: await Category.find().sort({ name: 1 }) }),
);
router.get("/:id", async (req, res) => {
  const video = await Video.findOne({
    _id: req.params.id,
    published: true,
  }).populate("createdBy", "name role");
  if (!video) return res.status(404).json({ message: "Video not found." });
  Video.updateOne({ _id: video.id }, { $inc: { views: 1 } }).exec();
  res.json({ video });
});
router.post("/", auth, admin, async (req, res) => {
  const video = await Video.create({ ...req.body, createdBy: req.user.id });
  res.status(201).json({ video });
});
router.patch("/:id", auth, admin, async (req, res) => {
  const video = await Video.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!video) return res.status(404).json({ message: "Video not found." });
  res.json({ video });
});
router.delete("/:id", auth, admin, async (req, res) => {
  await Video.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});
module.exports = router;
