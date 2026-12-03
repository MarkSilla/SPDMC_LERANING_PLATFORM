const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
  "www.youtube-nocookie.com",
]);

const FACEBOOK_HOSTS = new Set([
  "facebook.com",
  "www.facebook.com",
  "m.facebook.com",
  "fb.watch",
  "www.fb.watch",
]);

export function detectMediaLink(input = "") {
  let url;
  try {
    url = new URL(input.trim());
  } catch {
    return { provider: "invalid", embedUrl: "" };
  }

  if (!["http:", "https:"].includes(url.protocol))
    return { provider: "invalid", embedUrl: "" };

  const host = url.hostname.toLowerCase().replace(/^www\./, "");

  if (YOUTUBE_HOSTS.has(url.hostname.toLowerCase())) {
    const videoId =
      host === "youtu.be"
        ? url.pathname.split("/").filter(Boolean)[0]
        : url.searchParams.get("v") ||
          url.pathname.match(/\/(?:embed|shorts|live)\/([^/?]+)/)?.[1];
    const isPortrait = /\/shorts\//i.test(url.pathname);

    return videoId
      ? {
          provider: "youtube",
          embedUrl: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}`,
          isPortrait,
        }
      : { provider: "invalid", embedUrl: "" };
  }

  if (FACEBOOK_HOSTS.has(url.hostname.toLowerCase())) {
    return {
      provider: "facebook",
      embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url.href)}&show_text=false&width=720`,
      // Facebook share/reel URLs do not reliably reveal the video's aspect ratio.
      // Keep the responsive plugin in its native landscape frame to avoid tall
      // containers with a large black area below landscape videos.
      isPortrait: false,
    };
  }

  if (/\.(mp4|webm|mov|m4v)$/i.test(url.pathname))
    return { provider: "file-url", embedUrl: url.href };

  return { provider: "invalid", embedUrl: "" };
}
