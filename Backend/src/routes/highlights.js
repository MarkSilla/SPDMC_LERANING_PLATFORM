const router = require("express").Router();
const ClinicHighlight = require("../models/ClinicHighlight");

router.get("/", async (req, res, next) => {
  try {
    const filter = { published: true };
    if (typeof req.query.category === "string" && req.query.category.trim()) {
      filter.category = req.query.category.trim();
    }
    if (req.query.featuredOnServices === "true") {
      filter.featuredOnServices = true;
      filter.facebookUrl = { $exists: true, $ne: "" };
    }
    const posts = await ClinicHighlight.find(filter)
      .select(
        "title description category images imageUrl altText facebookUrl facebookEmbedUrl eventDate createdAt createdBy",
      )
      .populate("createdBy", "name")
      .sort({ createdAt: -1 })
      .limit(100);
    res.json({ posts });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
