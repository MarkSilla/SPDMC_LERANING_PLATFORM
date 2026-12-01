require("dotenv").config();

const mongoose = require("mongoose");
const User = require("./models/User");

async function seedAdmin() {
  const { MONGODB_URI, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!MONGODB_URI || !ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error(
      "Set MONGODB_URI, ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD in Backend/.env.",
    );
  }
  if (ADMIN_PASSWORD.length < 10) {
    throw new Error("ADMIN_PASSWORD must contain at least 10 characters.");
  }

  await mongoose.connect(MONGODB_URI);
  const email = ADMIN_EMAIL.trim().toLowerCase();
  let admin = await User.findOne({ email }).select("+password");

  if (admin) {
    if (admin.role !== "admin") {
      admin.role = "admin";
      await admin.save();
      console.log("Configured admin account role updated.");
    } else {
      console.log(
        "Configured admin account already exists; no password changes made.",
      );
    }
    return;
  }

  admin = await User.create({
    name: ADMIN_NAME.trim(),
    email,
    password: ADMIN_PASSWORD,
    role: "admin",
  });
  console.log("Admin account created from Backend/.env.");
  return admin;
}

seedAdmin()
  .catch((error) => {
    console.error("Admin seed failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });
