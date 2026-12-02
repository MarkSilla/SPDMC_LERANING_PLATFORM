const router = require("express").Router();
const ClinicHighlight = require("../models/ClinicHighlight");

router.get("/", async (req, res, next) => {
  try {
    const posts = await ClinicHighlight.find({ published: true })
      .select(
        "title description category images imageUrl altText eventDate createdAt createdBy",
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
