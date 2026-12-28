import { memo } from "react";
import { detectMediaLink } from "../../utils/mediaLink";

function VideoPlayer({ source, title, poster, autoplay = false }) {
  const media = detectMediaLink(source);
  const embedUrl = (() => {
    if (!autoplay || !media.embedUrl) return media.embedUrl;
    const url = new URL(media.embedUrl);
    url.searchParams.set("autoplay", "1");
    if (media.provider === "youtube") url.searchParams.set("playsinline", "1");
    return url.toString();
  })();

  if (media.provider === "facebook" || media.provider === "youtube") {
    return (
      <iframe
        className="block size-full border-0 bg-[#111]"
        src={embedUrl}
        title={title}
        // This iframe stays mounted in the persistent preview host. Lazy loading
        // can make browsers suspend/recreate the embed when its visual parent is
        // minimized or moved while navigating the SPA.
        loading="eager"
        scrolling="no"
        allow="autoplay; accelerometer; clipboard-write; encrypted-media; picture-in-picture; web-share"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
    );
  }

  if (media.provider === "file-url") {
    return (
      <video
        className="block size-full bg-[#111] object-contain"
        controls
        autoPlay={autoplay}
        playsInline
        src={media.embedUrl}
        poster={poster}
      />
    );
  }

  return (
    <p className="p-6 text-sm text-white" role="status">
      This video source is unsupported. Please use a public YouTube or Facebook
      video link, or a direct video file URL.
    </p>
  );
}

// Minimizing or dragging the floating player only changes its outer layout.
// Keep the provider iframe subtree untouched so YouTube/Facebook do not reset
// their playback session during those UI updates.
export default memo(VideoPlayer);
