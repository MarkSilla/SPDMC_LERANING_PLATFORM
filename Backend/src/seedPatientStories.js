require("dotenv").config();

const mongoose = require("mongoose");
const ClinicHighlight = require("./models/ClinicHighlight");
const { buildFacebookReelEmbed } = require("./utils/facebookReel");

const patientStories = [
  {
    title: "Patient Story: Norby Kaligid",
    description:
      "A patient sharing his personal health journey and experience with SPDMC.",
    facebookUrl: "https://www.facebook.com/reel/2178224306104109",
  },
  {
    title: "Patient Story: Donald Oligario",
    description:
      "A patient sharing his personal experience and conversation about kidney health.",
    facebookUrl: "https://www.facebook.com/reel/1842978103684362",
  },
];

async function seedPatientStories() {
  if (!process.env.MONGODB_URI) {
    throw new Error("Set MONGODB_URI in Backend/.env before seeding patient stories.");
  }

  await mongoose.connect(process.env.MONGODB_URI);
  for (const story of patientStories) {
    const facebook = buildFacebookReelEmbed(story.facebookUrl);
    await ClinicHighlight.updateOne(
      { title: story.title },
      {
        $set: { featuredOnServices: true },
        $setOnInsert: {
          ...story,
          ...facebook,
          category: "Patient Stories",
          images: [],
          imageUrl: "",
          imagePublicId: "",
          altText: "",
          published: true,
        },
      },
      { upsert: true, runValidators: true },
    );
    console.log(`Seeded if missing: ${story.title}`);
  }
}

seedPatientStories()
  .catch((error) => {
    console.error("Patient story seed failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });
