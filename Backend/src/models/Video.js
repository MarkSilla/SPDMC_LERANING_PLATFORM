const mongoose = require("mongoose");
const schema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, required: true, maxlength: 5000 },
    category: { type: String, required: true, trim: true },
    videoUrl: { type: String, required: true },
    thumbnailUrl: { type: String, default: "" },
    duration: { type: String, default: "" },
    orientation: {
      type: String,
      enum: ["auto", "landscape", "portrait"],
      // Existing videos predate the orientation setting; show those as portrait.
      default: "portrait",
    },
    views: { type: Number, default: 0 },
    published: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);
module.exports = mongoose.model("Video", schema);
