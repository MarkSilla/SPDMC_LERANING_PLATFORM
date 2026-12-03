import { Link, useLocation } from "react-router-dom";
import { detectMediaLink } from "../../utils/mediaLink";

export default function VideoCard({ video }) {
  const location = useLocation();
  const returnTo = `${location.pathname}${location.search}`;
  const media = detectMediaLink(video.videoUrl);
  const isPortrait =
    video.orientation === "portrait" ||
    (video.orientation !== "landscape" && media.isPortrait);
  const hasEmbed = ["facebook", "youtube"].includes(media.provider);

  return (
    <article className="video-card">
      <div
        className={`video-card-preview${isPortrait ? " is-portrait" : ""}${hasEmbed ? " is-embedded" : ""}`}
      >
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
            scrolling="no"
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
          state={{ backgroundLocation: location, from: returnTo }}
          aria-label={`Open video preview: ${video.title}`}
        >
          <span aria-hidden="true">▶</span>
        </Link>
      </div>
      <div className="video-card-content">
        <small className="awareness-topic">{video.category}</small>
        <h3>
          <Link
            to={`/video/${video._id}`}
            state={{ backgroundLocation: location, from: returnTo }}
          >
            {video.title}
          </Link>
        </h3>
        {video.description && (
          <p className="awareness-summary video-card-description">
            {video.description}
          </p>
        )}
        <p>{(video.views || 0).toLocaleString()} views · SPDMC</p>
      </div>
    </article>
  );
}
