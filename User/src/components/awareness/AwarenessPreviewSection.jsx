import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api/client";

export default function AwarenessPreviewSection() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    api
      .get("/gallery")
      .then(({ data }) => setPosts((data.posts || []).slice(0, 3)))
      .catch(() => setPosts([]));
  }, []);

  return (
    <section className="section awareness-home-section">
      <div className="section-title home-section-title">
        <div>
          <small>HEALTH AWARENESS</small>
          <h2>Everyday guidance for your wellbeing.</h2>
        </div>
        <Link to="/health-awareness">Browse all guides →</Link>
      </div>

      {posts.length > 0 ? (
        <div className="awareness-grid">
          {posts.map((post) => (
            <Link
              className="awareness-card"
              key={post._id}
              to="/health-awareness"
              aria-label={`Browse health guide: ${post.title}`}
            >
              <span className="awareness-image-wrap">
                <img src={post.imageUrl} alt={post.altText} loading="lazy" />
              </span>
              <span className="awareness-card-copy">
                <span className="awareness-topic">{post.category}</span>
                <strong>{post.title}</strong>
                {post.description && (
                  <span className="awareness-summary">{post.description}</span>
                )}
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <div className="awareness-home-empty">
          <p>Health awareness guides from the clinic will appear here.</p>
          <Link to="/health-awareness">Visit the health gallery →</Link>
        </div>
      )}
    </section>
  );
}
