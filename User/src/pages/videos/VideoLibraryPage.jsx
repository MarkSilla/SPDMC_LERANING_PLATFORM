import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../../api/client";
import { videoCategories } from "../../data/clinic";
import VideoCard from "../../components/videos/VideoCard";
export default function VideoLibraryPage() {
  const [videos, setVideos] = useState([]);
  const [params, setParams] = useSearchParams();
  useEffect(() => {
    api
      .get("/videos?limit=100")
      .then((r) => setVideos(r.data.videos || []))
      .catch(() => {});
  }, []);
  const q = params.get("q") || "",
    category = params.get("category") || "";
  const shown = videos.filter(
    (v) =>
      (!category || v.category === category) &&
      `${v.title} ${v.description}`.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <main className="page video-library-page">
      <small>THE SPDMC VIDEO LIBRARY</small>
      <h1>
        Learn something <em>good for you.</em>
      </h1>
      <p>Health education shared with care by our clinic team.</p>
      <input
        aria-label="Search videos"
        placeholder="Search videos"
        value={q}
        onChange={(e) =>
          setParams({ ...Object.fromEntries(params), q: e.target.value })
        }
      />
      <div className="filters">
        <button onClick={() => setParams({})}>All videos</button>
        {videoCategories.map((c) => (
          <button key={c} onClick={() => setParams({ category: c })}>
            {c}
          </button>
        ))}
      </div>
      {shown.length ? (
        <div className="video-grid">
          {shown.map((v) => (
            <VideoCard key={v._id} video={v} />
          ))}
        </div>
      ) : (
        <p className="empty">
          No videos found.{" "}
          <Link to="/admin/login">Staff can add the first video.</Link>
        </p>
      )}
    </main>
  );
}
