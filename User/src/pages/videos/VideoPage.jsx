import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../../api/client";
import VideoPlayer from "../../components/videos/VideoPlayer";
import { detectMediaLink } from "../../utils/mediaLink";
export default function VideoPage() {
  const { id } = useParams();
  const [v, setV] = useState(null);
  useEffect(() => {
    api
      .get(`/videos/${id}`)
      .then((r) => setV(r.data.video))
      .catch(() => setV(null));
  }, [id]);
  if (!v)
    return (
      <main className="page">
        <h1>Video not found</h1>
        <Link to="/videos">Return to library</Link>
      </main>
    );
  const media = detectMediaLink(v.videoUrl);
  return (
    <main className="page video-detail">
      <div className={`player${media.isPortrait ? " player--portrait" : ""}`}>
        <VideoPlayer
          source={v.videoUrl}
          title={v.title}
          poster={v.thumbnailUrl}
        />
      </div>
      <section className="video-details" aria-labelledby="video-title">
        <small className="video-category">{v.category}</small>
        <h1 id="video-title">{v.title}</h1>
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
    </main>
  );
}
