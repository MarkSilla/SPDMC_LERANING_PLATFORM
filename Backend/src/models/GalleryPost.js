const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, default: "", trim: true, maxlength: 3000 },
    category: { type: String, required: true, trim: true, maxlength: 80 },
    imageUrl: { type: String, required: true },
    imagePublicId: { type: String, required: true },
    altText: { type: String, required: true, trim: true, maxlength: 240 },
    published: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

module.exports = mongoose.model("GalleryPost", schema);
