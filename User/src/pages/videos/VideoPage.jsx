import { useEffect, useState } from "react";
import { useParams, Link, useLocation, useNavigate } from "react-router-dom";
import { api } from "../../api/client";
import VideoPlayer from "../../components/videos/VideoPlayer";
import { detectMediaLink } from "../../utils/mediaLink";
import spdmcLogo from "../../assets/Short_Logo.png";
import useBodyScrollLock from "../../hooks/useBodyScrollLock";
export default function VideoPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [v, setV] = useState(null);
  const [loading, setLoading] = useState(true);
  useBodyScrollLock(Boolean(v));

  const closePreview = () =>
    navigate(
      location.state?.backgroundLocation || location.state?.from || "/videos",
    );

  useEffect(() => {
    if (!v) return undefined;

    const closeOnEscape = (event) => {
      if (event.key === "Escape") closePreview();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [v, location.state, navigate]);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/videos/${id}`)
      .then((r) => setV(r.data.video))
      .catch(() => setV(null))
      .finally(() => setLoading(false));
  }, [id]);
  if (loading)
    return (
      <main className="page">
        <p className="empty">Loading video…</p>
      </main>
    );
  if (!v)
    return (
      <main className="page">
        <h1>Video not found</h1>
        <Link to="/videos">Return to library</Link>
      </main>
    );
  const media = detectMediaLink(v.videoUrl);
  return (
    <div
      className="video-preview-overlay"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closePreview();
      }}
    >
      <section
        className="video-detail"
        role="dialog"
        aria-modal="true"
        aria-labelledby="video-title"
      >
        <button
          className="video-preview-close"
          type="button"
          aria-label="Close video preview"
          onClick={closePreview}
        >
          <span aria-hidden="true">×</span>
        </button>
        <div className="video-preview-media">
          <div className={`player${media.isPortrait ? " player--portrait" : ""}`}>
            <VideoPlayer
              source={v.videoUrl}
              title={v.title}
              poster={v.thumbnailUrl}
            />
          </div>
        </div>
        <section className="video-details" aria-labelledby="video-title">
        <div className="video-post-author">
          <img src={spdmcLogo} alt="SPDMC" />
          <div>
            <strong>Samuel P. Dizon Medical Clinic</strong>
            <span>
              Posted by {v.createdBy?.name || "SPDMC Clinic Team"}
              {v.createdAt &&
                ` · ${new Intl.DateTimeFormat("en-PH", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                }).format(new Date(v.createdAt))}`}
            </span>
          </div>
        </div>
        <small className="video-category">{v.category}</small>
        <h1 id="video-title">{v.title}</h1>
        <div className="video-post-stats">
          <span>{(v.views || 0).toLocaleString()} views</span>
          {v.duration && <span>{v.duration}</span>}
        </div>
        <p className="video-description">{v.description}</p>
        {media.provider === "facebook" && (
          <aside className="video-source-note">
            <p>
              If Facebook says this video is unavailable, open the original
              post. It may need to be public or use its direct video-post URL
              instead of a share link.
            </p>
            <a href={v.videoUrl} target="_blank" rel="noreferrer">
              Open on Facebook
            </a>
          </aside>
        )}
        </section>
      </section>
    </div>
  );
}
