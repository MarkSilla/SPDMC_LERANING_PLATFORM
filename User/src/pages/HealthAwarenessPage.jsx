import { useEffect, useMemo, useState } from "react";
import { api } from "../api/client";
import spdmcLogo from "../assets/SPDMC_LOGO.png";
import useBodyScrollLock from "../hooks/useBodyScrollLock";

export default function HealthAwarenessPage() {
  const [posts, setPosts] = useState([]);
  const [category, setCategory] = useState("All topics");
  const [selected, setSelected] = useState(null);
  const [captionExpanded, setCaptionExpanded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useBodyScrollLock(Boolean(selected));

  useEffect(() => {
    api
      .get("/gallery")
      .then(({ data }) => setPosts(data.posts || []))
      .catch(() =>
        setError(
          "The gallery could not load right now. Please try again later.",
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(
    () => ["All topics", ...new Set(posts.map((post) => post.category))],
    [posts],
  );
  const visiblePosts =
    category === "All topics"
      ? posts
      : posts.filter((post) => post.category === category);

  return (
    <main className="page awareness-page">
      <small>HEALTH AWARENESS · SPDMC</small>
      <h1>
        Helpful knowledge, <em>shared visually.</em>
      </h1>
      <p>
        Browse health awareness guides and infographics prepared by the SPDMC
        team.
      </p>

      {categories.length > 1 && (
        <div
          className="filters awareness-filters"
          aria-label="Filter gallery by topic"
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

      {loading && <p className="empty">Loading health awareness posts…</p>}
      {error && (
        <p className="empty" role="alert">
          {error}
        </p>
      )}
      {!loading && !error && visiblePosts.length === 0 && (
        <div className="awareness-empty">
          <span aria-hidden="true">✳</span>
          <h2>New health guides are on the way</h2>
          <p>Published infographics from the clinic will appear here.</p>
        </div>
      )}

      {visiblePosts.length > 0 && (
        <div className="awareness-grid">
          {visiblePosts.map((post) => (
            <button
              className="awareness-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spdmc-green"
              key={post._id}
              type="button"
              onClick={() => {
                setSelected(post);
                setCaptionExpanded(false);
              }}
              aria-label={`View infographic: ${post.title}`}
            >
              <span className="awareness-image-wrap">
                <img src={post.imageUrl} alt={post.altText} loading="lazy" />
                <span className="awareness-view">View guide</span>
              </span>
              <span className="awareness-card-copy">
                <span className="awareness-topic">{post.category}</span>
                <strong>{post.title}</strong>
                {post.description && (
                  <span className="awareness-summary">{post.description}</span>
                )}
              </span>
            </button>
          ))}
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
            aria-labelledby="awareness-modal-title"
          >
            <button
              className="awareness-modal-close"
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close infographic"
            >
              ×
            </button>
            <div className="awareness-modal-image">
              <img src={selected.imageUrl} alt={selected.altText} />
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
              <h2 id="awareness-modal-title">{selected.title}</h2>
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
