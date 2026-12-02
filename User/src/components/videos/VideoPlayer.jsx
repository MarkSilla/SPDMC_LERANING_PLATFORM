import { detectMediaLink } from "../../utils/mediaLink";

export default function VideoPlayer({ source, title, poster }) {
  const media = detectMediaLink(source);

  if (media.provider === "facebook" || media.provider === "youtube") {
    return (
      <iframe
        className="video-embed"
        src={media.embedUrl}
        title={title}
        loading="lazy"
        scrolling="no"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
    );
  }

  if (media.provider === "file-url") {
    return (
      <video
        className="video-native"
        controls
        playsInline
        src={media.embedUrl}
        poster={poster}
      />
    );
  }

  return (
    <p className="video-source-error" role="status">
      This video source is unsupported. Please use a public YouTube or Facebook
      video link, or a direct video file URL.
    </p>
  );
}
