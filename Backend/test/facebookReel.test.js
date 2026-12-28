const test = require("node:test");
const assert = require("node:assert/strict");
const { buildFacebookReelEmbed } = require("../src/utils/facebookReel");

test("accepts the requested public Facebook Reel links and builds official embeds", () => {
  for (const id of ["2178224306104109", "1842978103684362"]) {
    const url = `https://www.facebook.com/reel/${id}`;
    const result = buildFacebookReelEmbed(url);
    assert.equal(result.facebookUrl, url);
    assert.match(result.facebookEmbedUrl, /^https:\/\/www\.facebook\.com\/plugins\/video\.php\?/);
    assert.ok(result.facebookEmbedUrl.includes(encodeURIComponent(url)));
  }
});

test("accepts Facebook video post variants and short links", () => {
  assert.ok(buildFacebookReelEmbed("https://www.facebook.com/watch/?v=123"));
  assert.ok(buildFacebookReelEmbed("https://www.facebook.com/spdmc/videos/123/"));
  assert.ok(buildFacebookReelEmbed("https://fb.watch/abc123/"));
});

test("rejects non-Facebook, non-HTTPS, embed, and unsupported paths", () => {
  for (const url of [
    "http://www.facebook.com/reel/123",
    "https://facebook.com.evil.example/reel/123",
    "https://www.facebook.com/plugins/video.php?href=anything",
    "https://www.facebook.com/share/r/abc123",
    "javascript:alert(1)",
  ]) {
    assert.equal(buildFacebookReelEmbed(url), null, url);
  }
});

test("allows an empty Facebook link to remove a Reel", () => {
  assert.deepEqual(buildFacebookReelEmbed("  "), {
    facebookUrl: "",
    facebookEmbedUrl: "",
  });
});
