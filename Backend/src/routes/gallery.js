const router = require("express").Router();
const GalleryPost = require("../models/GalleryPost");

router.get("/", async (req, res, next) => {
  try {
    const filter = { published: true };
    if (req.query.category) filter.category = String(req.query.category).trim();
    const posts = await GalleryPost.find(filter)
      .select("title description category imageUrl altText createdAt")
      .sort({ createdAt: -1 })
      .limit(100);
    res.json({ posts });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
