const FACEBOOK_HOSTS = new Set([
  "facebook.com",
  "www.facebook.com",
  "m.facebook.com",
  "fb.watch",
  "www.fb.watch",
]);

function buildFacebookReelEmbed(value) {
  const originalUrl = String(value || "").trim();
  if (!originalUrl) return { facebookUrl: "", facebookEmbedUrl: "" };

  let url;
  try {
    url = new URL(originalUrl);
  } catch {
    return null;
  }

  if (url.protocol !== "https:" || !FACEBOOK_HOSTS.has(url.hostname.toLowerCase())) {
    return null;
  }

  const path = url.pathname;
  const isReel = /^\/reel\/[A-Za-z0-9._-]+\/?$/i.test(path);
  const isWatch = /^\/watch\/?$/i.test(path) && Boolean(url.searchParams.get("v"));
  const isVideoPost = /^\/[^/]+\/videos\/[A-Za-z0-9._-]+\/?$/i.test(path);
  const isShortVideo = url.hostname.toLowerCase().endsWith("fb.watch") && path.length > 1;
  if (!isReel && !isWatch && !isVideoPost && !isShortVideo) return null;

  const embedSource = new URL(url.href);
  const videoId = isWatch ? embedSource.searchParams.get("v") : "";
  embedSource.search = "";
  embedSource.hash = "";
  if (videoId) embedSource.searchParams.set("v", videoId);

  return {
    facebookUrl: originalUrl,
    facebookEmbedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(embedSource.toString())}&show_text=false&width=720`,
  };
}

module.exports = { buildFacebookReelEmbed };
