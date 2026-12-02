const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, default: "", trim: true, maxlength: 3000 },
    category: {
      type: String,
      required: true,
      enum: [
        "Patient Stories",
        "Certificates",
        "Awards",
        "Milestones",
        "Clinic Events",
      ],
    },
    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String, required: true },
        altText: { type: String, required: true, trim: true, maxlength: 240 },
      },
    ],
    imageUrl: { type: String, default: "" },
    imagePublicId: { type: String, default: "" },
    altText: { type: String, default: "", trim: true, maxlength: 240 },
    eventDate: { type: Date, default: null },
    published: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

module.exports = mongoose.model("ClinicHighlight", schema);
