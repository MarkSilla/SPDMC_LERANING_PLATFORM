import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api/client";
import ClinicPhotoCollage from "./ClinicPhotoCollage";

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

export default function HighlightsPreviewSection() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    api
      .get("/highlights")
      .then(({ data }) => setPosts((data.posts || []).slice(0, 3)))
      .catch(() => setPosts([]));
  }, []);

  return (
    <section className="section clinic-highlights-home-section">
      <div className="section-title home-section-title">
        <div>
          <small>CLINIC UPDATES &amp; HIGHLIGHTS</small>
          <h2>Moments and milestones worth celebrating.</h2>
        </div>
        <Link to="/clinic-highlights">Browse all highlights →</Link>
      </div>

      {posts.length > 0 ? (
        <div className="awareness-grid">
          {posts.map((post) => {
            const images = getImages(post);

            return (
              <Link
                className="awareness-card highlight-card"
                key={post._id}
                to="/clinic-highlights"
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
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="awareness-home-empty">
          <p>Clinic achievements and updates will appear here.</p>
          <Link to="/clinic-highlights">Visit clinic highlights →</Link>
        </div>
      )}
    </section>
  );
}
