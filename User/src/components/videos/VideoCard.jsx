import { Link } from "react-router-dom";
import { detectMediaLink } from "../../utils/mediaLink";

export default function VideoCard({ video }) {
  const media = detectMediaLink(video.videoUrl);
  const hasEmbed = ["facebook", "youtube"].includes(media.provider);

  return (
    <article className="video-card">
      <div className="video-card-preview">
        {video.thumbnailUrl ? (
          <img
            src={video.thumbnailUrl}
            alt={`${video.title} thumbnail`}
            loading="lazy"
          />
        ) : hasEmbed ? (
          <iframe
            src={media.embedUrl}
            title={`${video.title} preview`}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : media.provider === "file-url" ? (
          <video src={media.embedUrl} muted playsInline preload="metadata" />
        ) : (
          <div
            className="video-card-empty-preview"
            aria-label="Video preview unavailable"
          >
            <span aria-hidden="true">▶</span>
            <small>Video preview</small>
          </div>
        )}
        <Link
          className="video-card-open"
          to={`/video/${video._id}`}
          aria-label={`Open video preview: ${video.title}`}
        >
          <span aria-hidden="true">▶</span>
        </Link>
      </div>
      <div className="video-card-content">
        <small>{video.category}</small>
        <h3>
          <Link to={`/video/${video._id}`}>{video.title}</Link>
        </h3>
        <p>{(video.views || 0).toLocaleString()} views · SPDMC</p>
      </div>
    </article>
  );
}
