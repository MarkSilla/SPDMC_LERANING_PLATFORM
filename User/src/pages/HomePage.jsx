import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { api } from "../api/client";
import { clinic } from "../data/clinic";
import HoursTable from "../components/clinic/HoursTable";
import ClinicStatusBar from "../components/clinic/ClinicStatusBar";
import VideoCard from "../components/videos/VideoCard";
export default function HomePage() {
  const [videos, setVideos] = useState([]);
  useEffect(() => {
    api
      .get("/videos?limit=3")
      .then((r) => setVideos(r.data.videos || []))
      .catch(() => {});
  }, []);
  return (
    <main>
      <section className="hero">
        <div>
          <small>CARE THAT SEES THE WHOLE YOU</small>
          <h1>
            Health is a journey.
            <br />
            <em>Let’s take it together.</em>
          </h1>
          <p>
            Thoughtful guidance and practical learning from Dr. Samuel P. Dizon
            and the SPDMC care team.
          </p>
          <Link className="button" to="/videos">
            Explore video library →
          </Link>
          <ClinicStatusBar />
        </div>
        <div className="hero-photo" aria-label="Dr. Samuel P. Dizon" />
      </section>
      <section className="intro">
        <span>WHOLE PERSON CARE</span>
        <span>LEARN AT YOUR PACE</span>
        <span>GUIDANCE WITH CARE</span>
      </section>
      <section className="section">
        <div className="section-title">
          <div>
            <small>LEARN WITH SPDMC</small>
            <h2>Knowledge for your wellbeing journey.</h2>
          </div>
          <Link to="/videos">Browse all videos →</Link>
        </div>
        {videos.length ? (
          <div className="video-grid">
            {videos.map((v) => (
              <VideoCard key={v._id} video={v} />
            ))}
          </div>
        ) : (
          <p className="empty">New clinic videos are coming soon.</p>
        )}
      </section>
      <section className="visit">
        <div>
          <small>VISIT THE CLINIC</small>
          <h2>Care, close to home.</h2>
          <p>{clinic.address}</p>
          <Link to="/contact">Plan your visit →</Link>
        </div>
        <HoursTable />
      </section>
    </main>
  );
}
