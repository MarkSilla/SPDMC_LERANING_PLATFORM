require("dotenv").config();

const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const express = require("express");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const adminHighlightRoutes = require("../src/routes/adminHighlights");
const highlightRoutes = require("../src/routes/highlights");
const ClinicHighlight = require("../src/models/ClinicHighlight");
const User = require("../src/models/User");

function integrationDatabaseUri(uri) {
  const parsed = new URL(uri);
  const sourceDatabase = parsed.pathname.replace(/^\/+/, "").split("/")[0];
  if (sourceDatabase && !parsed.searchParams.has("authSource")) {
    parsed.searchParams.set("authSource", sourceDatabase);
  }
  parsed.pathname = `/h_test_${crypto.randomBytes(5).toString("hex")}`;
  return parsed.toString();
}

async function request(baseUrl, path, { method = "GET", token, body } = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const data = await response.json();
  return { status: response.status, data };
}

async function run() {
  if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
    throw new Error("Set MONGODB_URI and JWT_SECRET in Backend/.env to run the isolated integration test.");
  }
  if (process.env.JWT_SECRET.trim().length < 32) {
    throw new Error("JWT_SECRET must contain at least 32 characters.");
  }

  let user;
  let server;
  const createdIds = [];
  let connected = false;
  try {
    await mongoose.connect(integrationDatabaseUri(process.env.MONGODB_URI), {
      serverSelectionTimeoutMS: 10000,
    });
    connected = true;
    user = await User.create({
      name: "SPDMC Highlights Integration Test",
      email: `highlights-test-${Date.now()}@example.invalid`,
      password: "integration-test-password",
      role: "admin",
    });
    const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: "5m" });

    const app = express();
    app.use(express.json());
    app.use("/api/highlights", highlightRoutes);
    app.use("/api/admin/highlights", adminHighlightRoutes);
    app.use((error, _req, res, _next) => {
      res.status(error.status || 500).json({ message: error.message });
    });
    server = app.listen(0, "127.0.0.1");
    await new Promise((resolve, reject) => {
      server.once("listening", resolve);
      server.once("error", reject);
    });
    const baseUrl = `http://127.0.0.1:${server.address().port}`;

    const created = await request(baseUrl, "/api/admin/highlights", {
      method: "POST",
      token,
      body: {
        title: "Integration patient story draft",
        description: "Draft description",
        category: "Patient Stories",
        facebookUrl: "https://www.facebook.com/reel/987654321001",
        images: [],
        published: false,
      },
    });
    assert.equal(created.status, 201, JSON.stringify(created.data));
    const postId = created.data.post._id;
    createdIds.push(postId);
    assert.equal(created.data.post.published, false);
    assert.match(created.data.post.facebookEmbedUrl, /facebook\.com\/plugins\/video\.php/);

    let filtered = await request(baseUrl, "/api/highlights?category=Patient%20Stories");
    assert.equal(filtered.status, 200);
    assert.ok(!filtered.data.posts.some((post) => post._id === postId), "drafts stay private");

    const edited = await request(baseUrl, `/api/admin/highlights/${postId}`, {
      method: "PATCH",
      token,
      body: {
        title: "Integration patient story edited",
        description: "Updated description",
        category: "Milestones",
        facebookUrl: "https://www.facebook.com/reel/987654321002",
      },
    });
    assert.equal(edited.status, 200, JSON.stringify(edited.data));
    assert.equal(edited.data.post.category, "Milestones");
    assert.equal(edited.data.post.description, "Updated description");
    assert.equal(edited.data.post.facebookUrl, "https://www.facebook.com/reel/987654321002");

    const clearedReel = await request(baseUrl, `/api/admin/highlights/${postId}`, {
      method: "PATCH",
      token,
      body: { facebookUrl: "", images: [] },
    });
    assert.equal(clearedReel.status, 200);
    assert.equal(clearedReel.data.post.facebookUrl, "");
    assert.equal(clearedReel.data.post.facebookEmbedUrl, "");
    const restoredReel = await request(baseUrl, `/api/admin/highlights/${postId}`, {
      method: "PATCH",
      token,
      body: { facebookUrl: "https://www.facebook.com/reel/987654321002" },
    });
    assert.equal(restoredReel.status, 200);

    const published = await request(baseUrl, `/api/admin/highlights/${postId}`, {
      method: "PATCH",
      token,
      body: { published: true },
    });
    assert.equal(published.status, 200);
    assert.equal(published.data.post.published, true);
    const allUpdates = await request(baseUrl, "/api/highlights");
    assert.ok(allUpdates.data.posts.some((post) => post._id === postId), "All Updates includes the published post");
    const servicesStories = await request(
      baseUrl,
      "/api/highlights?category=Milestones&featuredOnServices=true",
    );
    assert.ok(!servicesStories.data.posts.some((post) => post._id === postId), "ordinary highlight uploads do not appear in the fixed Services reel set");
    filtered = await request(baseUrl, "/api/highlights?category=Milestones");
    assert.ok(filtered.data.posts.some((post) => post._id === postId), "published category filter returns the post");
    const patientStories = await request(baseUrl, "/api/highlights?category=Patient%20Stories");
    assert.ok(!patientStories.data.posts.some((post) => post._id === postId), "category changes are reflected in filters");

    const unpublished = await request(baseUrl, `/api/admin/highlights/${postId}`, {
      method: "PATCH",
      token,
      body: { published: false },
    });
    assert.equal(unpublished.status, 200);
    assert.equal(unpublished.data.post.published, false);
    filtered = await request(baseUrl, "/api/highlights?category=Milestones");
    assert.ok(!filtered.data.posts.some((post) => post._id === postId), "unpublished posts stay private");

    const invalidUrl = await request(baseUrl, "/api/admin/highlights", {
      method: "POST",
      token,
      body: {
        title: "Unsafe embed must be rejected",
        description: "",
        category: "Patient Stories",
        facebookUrl: "https://example.com/embed.html",
        images: [],
        published: false,
      },
    });
    assert.equal(invalidUrl.status, 400);

    const deleted = await request(baseUrl, `/api/admin/highlights/${postId}`, {
      method: "DELETE",
      token,
    });
    assert.equal(deleted.status, 200, JSON.stringify(deleted.data));
    const adminPosts = await request(baseUrl, "/api/admin/highlights", { token });
    assert.ok(!adminPosts.data.posts.some((post) => post._id === postId), "delete removes the post");

    console.log("Highlights CRUD, publication visibility, filtering, and URL validation passed.");
  } finally {
    if (connected) {
      if (server) await new Promise((resolve) => server.close(resolve));
      if (createdIds.length) await ClinicHighlight.deleteMany({ _id: { $in: createdIds } });
      if (user) await User.deleteOne({ _id: user._id });
      await mongoose.connection.dropDatabase();
      await mongoose.disconnect();
    } else {
      await mongoose.disconnect().catch(() => {});
    }
  }
}

run().catch((error) => {
  console.error("Highlights integration test failed:", error.message);
  process.exitCode = 1;
});
