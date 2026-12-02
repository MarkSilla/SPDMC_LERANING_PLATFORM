import { useEffect, useMemo, useState } from "react";
import { api } from "../api/client";
import spdmcLogo from "../assets/SPDMC_LOGO.png";
import ClinicPhotoCollage from "../components/highlights/ClinicPhotoCollage";
import useBodyScrollLock from "../hooks/useBodyScrollLock";

const formatDate = (value) =>
  value
    ? new Intl.DateTimeFormat("en-PH", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }).format(new Date(value))
    : "";
const getImages = (post) =>
  post.images?.length
    ? post.images
    : post.imageUrl
      ? [{ url: post.imageUrl, altText: post.altText || post.title }]
      : [];

export default function ClinicHighlightsPage() {
  const [posts, setPosts] = useState([]);
  const [category, setCategory] = useState("All updates");
  const [selected, setSelected] = useState(null);
  const [imageIndex, setImageIndex] = useState(0);
  const [captionExpanded, setCaptionExpanded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useBodyScrollLock(Boolean(selected));

  useEffect(() => {
    api
      .get("/highlights")
      .then(({ data }) => setPosts(data.posts || []))
      .catch(() => setError("Clinic updates could not load right now."))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(
    () => ["All updates", ...new Set(posts.map((post) => post.category))],
    [posts],
  );
  const visiblePosts =
    category === "All updates"
      ? posts
      : posts.filter((post) => post.category === category);
  const selectedImages = selected ? getImages(selected) : [];
  const selectedImage = selectedImages[imageIndex] || selectedImages[0];

  return (
    <main className="page awareness-page clinic-highlights-page">
      <small>SPDMC · CLINIC UPDATES</small>
      <h1>
        Moments and milestones <em>worth celebrating.</em>
      </h1>
      <p>
        Certificates, awards, clinic milestones, and shared patient stories from
        the SPDMC community.
      </p>

      {categories.length > 1 && (
        <div
          className="filters awareness-filters"
          aria-label="Filter clinic updates"
        >
          {categories.map((item) => (
            <button
              className={category === item ? "selected" : ""}
              key={item}
              type="button"
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
      )}

      {loading && <p className="empty">Loading clinic updates…</p>}
      {error && (
        <p className="empty" role="alert">
          {error}
        </p>
      )}
      {!loading && !error && visiblePosts.length === 0 && (
        <div className="awareness-empty">
          <span aria-hidden="true">✳</span>
          <h2>Highlights are coming soon</h2>
          <p>Clinic achievements and updates will be shared here.</p>
        </div>
      )}

      {visiblePosts.length > 0 && (
        <div className="awareness-grid">
          {visiblePosts.map((post) => {
            const images = getImages(post);
            return (
              <button
                className="awareness-card highlight-card"
                key={post._id}
                type="button"
                onClick={() => {
                  setSelected(post);
                  setImageIndex(0);
                  setCaptionExpanded(false);
                }}
                aria-label={`View clinic highlight: ${post.title}`}
              >
                <span className="awareness-image-wrap">
                  <ClinicPhotoCollage images={images} title={post.title} />
                  <span className="awareness-view">View highlight</span>
                </span>
                <span className="awareness-card-copy">
                  <span className="awareness-topic">{post.category}</span>
                  <strong>{post.title}</strong>
                  <span className="highlight-card-date">
                    {post.eventDate
                      ? `Event date · ${formatDate(post.eventDate)}`
                      : `Posted · ${formatDate(post.createdAt)}`}
                  </span>
                  {post.description && (
                    <span className="awareness-summary">
                      {post.description}
                    </span>
                  )}
                  <span className="highlight-card-author">
                    Shared by {post.createdBy?.name || "SPDMC Clinic Team"}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      {selected && (
        <div
          className="awareness-modal"
          role="presentation"
          onMouseDown={(event) =>
            event.target === event.currentTarget && setSelected(null)
          }
        >
          <section
            className="awareness-modal-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="highlight-title"
          >
            <button
              className="awareness-modal-close"
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close clinic highlight"
            >
              ×
            </button>
            <div className="awareness-modal-image">
              <img
                src={selectedImage?.url}
                alt={selectedImage?.altText || selected.title}
              />
              {selectedImages.length > 1 && (
                <>
                  <button
                    className="highlight-carousel-control previous"
                    type="button"
                    aria-label="Show previous photo"
                    onClick={() =>
                      setImageIndex(
                        (index) =>
                          (index - 1 + selectedImages.length) %
                          selectedImages.length,
                      )
                    }
                  >
                    ‹
                  </button>
                  <button
                    className="highlight-carousel-control next"
                    type="button"
                    aria-label="Show next photo"
                    onClick={() =>
                      setImageIndex(
                        (index) => (index + 1) % selectedImages.length,
                      )
                    }
                  >
                    ›
                  </button>
                  <span className="highlight-carousel-count">
                    {imageIndex + 1} / {selectedImages.length}
                  </span>
                </>
              )}
            </div>
            <div className="awareness-modal-copy">
              <div className="awareness-modal-brand">
                <img src={spdmcLogo} alt="SPDMC" />
                <span>
                  Samuel P. Dizon Medical Clinic
                  <small>Integrative Medicine &amp; Wellness Center</small>
                </span>
              </div>
              <span className="awareness-topic">{selected.category}</span>
              <h2 id="highlight-title">{selected.title}</h2>
              <div className="highlight-modal-meta">
                <span>
                  {selected.eventDate
                    ? `Event date · ${formatDate(selected.eventDate)}`
                    : `Posted · ${formatDate(selected.createdAt)}`}
                </span>
                <span>
                  Shared by {selected.createdBy?.name || "SPDMC Clinic Team"}
                </span>
              </div>
              {selected.description && (
                <>
                  <p className={captionExpanded ? "expanded" : "collapsed"}>
                    {selected.description}
                  </p>
                  {selected.description.length > 180 && (
                    <button
                      className="awareness-see-more"
                      type="button"
                      aria-expanded={captionExpanded}
                      onClick={() =>
                        setCaptionExpanded((expanded) => !expanded)
                      }
                    >
                      {captionExpanded ? "See less" : "See more"}
                    </button>
                  )}
                </>
              )}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
