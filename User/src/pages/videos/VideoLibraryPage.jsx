import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../../api/client";
import clinicSign from "../../assets/Green SPDMC Medical Clinic Sign.png";
import { videoCategories } from "../../data/clinic";
import VideoCard from "../../components/videos/VideoCard";
import ContactCallout from "../../components/layout/ContactCallout";
import ExpandableCategoryFilters from "../../components/layout/ExpandableCategoryFilters";
import SearchField from "../../components/layout/SearchField";
import FloatingSearchOverlay from "../../components/layout/FloatingSearchOverlay";
import useFloatingSearch from "../../hooks/useFloatingSearch";
export default function VideoLibraryPage() {
  const [videos, setVideos] = useState([]);
  const [params, setParams] = useSearchParams();
  const { searchRowRef, isSearchFloating } = useFloatingSearch();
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
    <>
    <main className="video-library-page min-h-[65vh] w-full">
      <header className="relative isolate -mt-[80px] overflow-hidden bg-[#1F5E37] px-3 pt-[96px] pb-10 text-center text-white sm:px-5 md:-mt-[88px] md:pt-[112px] md:pb-12">
        <img
          className="pointer-events-none absolute inset-0 size-full scale-105 object-cover object-center blur-[2px]"
          src={clinicSign}
          alt=""
          aria-hidden="true"
        />
        <span className="pointer-events-none absolute inset-0 bg-[#1F5E37]/75 backdrop-blur-[2px]" aria-hidden="true" />
        <div className="relative z-10 mx-auto w-full">
          <small className="text-[11px] font-medium text-white/80 md:text-[13px]">The SPDMC video library</small>
          <h1 className="mx-auto my-2 w-full font-serif text-[clamp(24px,5vw,52px)] font-medium leading-[1.1] tracking-[-0.03em] text-white">
            Learn something <em>good for you.</em>
          </h1>
        </div>
        <nav aria-label="Breadcrumb" className="absolute bottom-3 left-3 z-10 text-left text-[11px] text-white/80 sm:bottom-4 sm:left-5">
          <Link className="transition-colors hover:text-white" to="/">Home</Link>
          <span className="px-2 text-white/60" aria-hidden="true">/</span>
          <span className="font-medium text-white" aria-current="page">Video library</span>
        </nav>
      </header>

      <section className="px-3 py-8 sm:px-5 md:py-10">
      <div className="mb-4 flex flex-col gap-2 sm:gap-3 md:mb-6 lg:flex-row lg:items-center" ref={searchRowRef}>
        <SearchField
          ariaLabel="Search videos"
          placeholder="Search videos"
          value={q}
          tabIndex={isSearchFloating ? -1 : 0}
          hidden={isSearchFloating}
          onChange={(event) =>
            setParams({ ...Object.fromEntries(params), q: event.target.value })
          }
        />
        <ExpandableCategoryFilters
          ariaLabel="Filter videos by category"
          items={[
            { value: "", label: "All videos" },
            ...videoCategories.map((item) => ({ value: item, label: item })),
          ]}
          value={category}
          onChange={(nextCategory) => {
            const next = Object.fromEntries(params);
            if (nextCategory) next.category = nextCategory;
            else delete next.category;
            setParams(next);
          }}
        />
      </div>
      {isSearchFloating && (
        <FloatingSearchOverlay
          ariaLabel="Search videos"
          placeholder="Search videos"
          value={q}
          onChange={(event) =>
            setParams({ ...Object.fromEntries(params), q: event.target.value })
          }
        />
      )}
      {shown.length ? (
        <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 lg:grid-cols-4">
          {shown.map((v) => (
            <VideoCard key={v._id} video={v} layout="overlay" />
          ))}
        </div>
      ) : (
        <p className="py-8 text-[#6e7a72]">
          No videos found.{" "}
          <Link to="/admin/login">Staff can add the first video.</Link>
        </p>
      )}
      </section>
    </main>
    <ContactCallout />
    </>
  );
}
