import { Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { api } from "../api/client";
import { clinic } from "../data/clinic";
import HoursTable from "../components/clinic/HoursTable";
import ClinicStatusBar from "../components/clinic/ClinicStatusBar";
import VideoCard from "../components/videos/VideoCard";
import AwarenessPreviewSection from "../components/awareness/AwarenessPreviewSection";
import PatientStoriesPreviewSection from "../components/highlights/PatientStoriesPreviewSection";
import { videoCategories } from "../data/clinic";
import { serviceCategories } from "../data/serviceCatalog";
import clinicLocationImage from "../assets/Clinic_Loc.jpg";
import doctorHeroImage from "../assets/Doctor_Hero.jpg";
import doctorWithPatient from "../assets/DocWithPatient.jpg";
import shortLogo from "../assets/Short_Logo.png";

const adjacentServiceCategoryId = (currentId, direction) => {
  const currentIndex = serviceCategories.findIndex((category) => category.id === currentId);
  const nextIndex = (currentIndex + direction + serviceCategories.length) % serviceCategories.length;
  return serviceCategories[nextIndex].id;
};

export default function HomePage() {
  const [videos, setVideos] = useState([]);
  const [selectedVideoCategory, setSelectedVideoCategory] = useState("All");
  const [selectedServiceCategoryId, setSelectedServiceCategoryId] = useState(serviceCategories[0]?.id ?? "");
  const serviceSwipeStartRef = useRef(null);
  const suppressServiceCardClickRef = useRef(false);
  const videoRailRef = useRef(null);
  const [videoRailEdges, setVideoRailEdges] = useState({ start: true, end: true });
  useEffect(() => {
    api
      .get("/videos?limit=100")
      .then((r) => setVideos(r.data.videos || []))
      .catch(() => {});
  }, []);
  const filteredVideos =
    selectedVideoCategory === "All"
      ? videos
      : videos.filter((video) => video.category === selectedVideoCategory);
  const featuredVideo = videos.find((video) => video.thumbnailUrl);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSelectedServiceCategoryId((currentId) => adjacentServiceCategoryId(currentId, 1));
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [selectedServiceCategoryId]);

  useEffect(() => {
    const rail = videoRailRef.current;
    if (!rail) return undefined;

    rail.scrollLeft = 0;
    const updateEdges = () => {
      setVideoRailEdges({
        start: rail.scrollLeft <= 1,
        end: rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 1,
      });
    };
    updateEdges();
    rail.addEventListener("scroll", updateEdges, { passive: true });
    const resizeObserver = new ResizeObserver(updateEdges);
    resizeObserver.observe(rail);

    return () => {
      rail.removeEventListener("scroll", updateEdges);
      resizeObserver.disconnect();
    };
  }, [selectedVideoCategory, filteredVideos.length]);

  const scrollVideoRail = (direction) => {
    const rail = videoRailRef.current;
    if (!rail) return;
    const firstCard = rail.firstElementChild;
    const step = firstCard
      ? firstCard.getBoundingClientRect().width + 16
      : rail.clientWidth * 0.8;
    rail.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  return (
    <main className="home-page w-full">
      <section className="grid w-full grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] items-center gap-x-3 gap-y-4 bg-gradient-to-br from-[#f7fbf6] to-white px-3 py-8 sm:px-5 md:grid-cols-2 md:gap-x-10 md:gap-y-5 md:py-14">
        <img className="col-start-1 row-start-1 mx-auto aspect-square w-full max-w-[460px] rounded-t-[48%] rounded-b-xl object-contain md:col-start-2 md:row-span-4 md:row-start-1 md:justify-self-start" src={doctorHeroImage} alt="Dr. Samuel P. Dizon" />
        <div className="col-start-2 row-start-1 min-w-0 max-w-[700px] md:col-start-1 md:row-start-1">
          <small className="text-[9px] font-bold tracking-[0.1em] text-spdmc-dark md:text-[11px] md:tracking-[0.13em]">CARE THAT SEES THE WHOLE YOU</small>
          <h1 className="my-2 font-serif text-[clamp(18px,5.2vw,22px)] font-medium leading-[1.08] tracking-[-0.03em] md:my-5 md:text-[clamp(32px,4.7vw,56px)] [&_em]:text-spdmc-green">
            Samuel P. Dizon Medical Clinic (SPDMC)
          </h1>
          <p className="mt-2 max-w-[560px] text-[12px] leading-[1.5] text-[#6e7a72] md:mt-3 md:text-base md:leading-[1.8]">
            Integrative Medicine &amp; Wellness Center in Olongapo City.
          </p>
        </div>
        <p className="col-span-2 row-start-2 mt-0 max-w-[560px] font-serif text-[17px] italic leading-relaxed text-spdmc-green md:col-start-1 md:col-span-1 md:row-start-2 md:text-lg">
          Health is a journey. Let’s take it together.
        </p>
        <div className="col-span-2 row-start-3 mt-0 flex flex-wrap gap-3 md:col-start-1 md:col-span-1 md:row-start-3 md:mt-1">
            <Link className="inline-flex min-h-11 items-center rounded-[7px] bg-spdmc-green px-[18px] py-[13px] text-sm font-semibold text-white transition hover:bg-[#188c27] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spdmc-green" to="/videos">
              Explore video library →
            </Link>
            <a className="inline-flex min-h-11 items-center rounded-[7px] border border-[#bdcfbf] bg-white px-[18px] py-[13px] text-sm font-semibold text-[#234d2d] transition-colors hover:bg-[#f0f5ee] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spdmc-green" href="/contact">
              Plan your visit →
            </a>
        </div>
        <div className="col-span-2 row-start-4 mt-0 max-w-[680px] md:col-start-1 md:col-span-1 md:row-start-4 md:mt-1">
          <ClinicStatusBar />
        </div>
      </section>
      <section className="w-full bg-[#f8f7f2] px-0 py-9 md:py-12">
        <div className="mb-6 flex flex-col items-start justify-between gap-4 px-3 sm:flex-row sm:items-end sm:px-5">
          <div className="max-w-[720px]">
            <small className="text-[11px] font-bold tracking-[0.13em] text-spdmc-dark">CLINIC SERVICES</small>
            <h2 className="mb-0 mt-1.5 font-serif text-[clamp(27px,3.2vw,38px)] font-medium leading-tight text-[#20372a]">
              Explore services at SPDMC.
            </h2>
            <p className="mb-0 mt-3 max-w-[620px] leading-[1.7] text-[#6e7a72]">
              Browse integrative medicine and wellness services offered at our Olongapo clinic.
            </p>
          </div>
          <Link className="inline-flex min-h-11 shrink-0 items-center rounded-[7px] border border-[#bdcfbf] bg-white px-4 py-3 text-sm font-semibold text-[#234d2d] transition-colors hover:bg-[#f0f5ee] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spdmc-green" to="/services">
            View all services →
          </Link>
        </div>
        <div
          className="touch-pan-y overflow-hidden md:hidden"
          onPointerDown={(event) => {
            if (event.pointerType === "mouse" && event.button !== 0) return;
            serviceSwipeStartRef.current = { x: event.clientX, y: event.clientY };
          }}
          onPointerUp={(event) => {
            const start = serviceSwipeStartRef.current;
            serviceSwipeStartRef.current = null;
            if (!start) return;
            const deltaX = event.clientX - start.x;
            const deltaY = event.clientY - start.y;
            if (Math.abs(deltaX) < 45 || Math.abs(deltaX) < Math.abs(deltaY) * 1.2) return;
            suppressServiceCardClickRef.current = true;
            window.setTimeout(() => { suppressServiceCardClickRef.current = false; }, 450);
            setSelectedServiceCategoryId((currentId) => adjacentServiceCategoryId(currentId, deltaX < 0 ? 1 : -1));
          }}
          onPointerCancel={() => { serviceSwipeStartRef.current = null; }}
          onClickCapture={(event) => {
            if (!suppressServiceCardClickRef.current) return;
            event.preventDefault();
            event.stopPropagation();
            suppressServiceCardClickRef.current = false;
          }}
        >
          {serviceCategories.map((category) => {
            if (category.id !== selectedServiceCategoryId) return null;
            return (
              <Link
                aria-label={`${category.name}. Explore this service category.`}
                className="service-category-slide-in group relative isolate flex min-h-[280px] w-full flex-col justify-end overflow-hidden bg-[#163c23] text-white transition-[filter] duration-200 ease-out hover:brightness-105 motion-reduce:transition-none"
                key={category.id}
                to={`/services#category=${encodeURIComponent(category.id)}`}
              >
                <img
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  loading="lazy"
                  src={category.image}
                />
                <span className="absolute inset-0 bg-gradient-to-t from-[#102719]/95 via-[#102719]/50 to-[#102719]/10" aria-hidden="true" />
                <span className="relative z-10 p-5">
                  <strong className="block font-serif text-[21px] font-medium leading-tight">{category.name}</strong>
                  <span className="mt-2 block text-sm leading-[1.55] text-white/90">{category.summary}</span>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-white">
                    Explore service <span aria-hidden="true">→</span>
                  </span>
                </span>
              </Link>
            );
          })}
          <div className="flex justify-center gap-2 py-3" aria-hidden="true">
            {serviceCategories.map((category) => (
              <span
                className={`h-1.5 rounded-full transition-[width,background-color] duration-200 ${category.id === selectedServiceCategoryId ? "w-5 bg-[#163c23]" : "w-1.5 bg-[#b7cbb9]"}`}
                key={category.id}
              />
            ))}
          </div>
        </div>
        <div className="hidden gap-0 md:grid md:grid-cols-2 xl:grid-cols-4">
          {serviceCategories.map((category) => (
            <Link
              className="group relative isolate flex min-h-[260px] min-w-0 flex-col justify-end overflow-hidden bg-[#163c23] text-white transition-[filter] duration-200 ease-out hover:brightness-105 motion-reduce:transition-none"
              key={category.id}
              to="/services"
            >
              <img
                alt=""
                aria-hidden="true"
                className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                loading="lazy"
                src={category.image}
              />
              <span className="absolute inset-0 bg-gradient-to-t from-[#102719]/95 via-[#102719]/50 to-[#102719]/10" aria-hidden="true" />
              <span className="relative z-10 p-5 sm:p-6">
                <strong className="block font-serif text-[21px] font-medium leading-tight">
                  {category.name}
                </strong>
                <span className="mt-2 block text-sm leading-[1.55] text-white/90">
                  {category.summary}
                </span>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-white">
                  Explore service <span aria-hidden="true">→</span>
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>
      <PatientStoriesPreviewSection />
      <section aria-labelledby="why-choose-heading" className="relative isolate w-full overflow-hidden bg-[#1F5E37] px-3 py-8 sm:px-5 md:py-10">
        <img
          className="pointer-events-none absolute left-1/2 top-1/2 z-0 size-56 -translate-x-1/2 -translate-y-1/2 object-contain opacity-[0.09] sm:size-72 md:size-[420px]"
          src={shortLogo}
          alt=""
          aria-hidden="true"
        />
        <div className="relative z-10 mx-auto max-w-[1180px]">
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 md:grid-rows-[auto_1fr] md:gap-x-10 md:gap-y-4">
            <div className="min-w-0 md:col-start-1 md:row-start-1">
              <h2 id="why-choose-heading" className="mb-0 font-serif text-[clamp(27px,3.2vw,38px)] font-medium leading-tight text-white">Why choose SPDMC?</h2>
              <p className="mb-0 mt-2 max-w-[720px] text-base leading-[1.6] text-[#e0eadf]">
                Integrative medicine and wellness care in Olongapo City, with room for your questions.
              </p>
            </div>
            <div className="order-1 min-w-0 md:col-start-2 md:row-span-2 md:row-start-1 md:order-none md:self-start">
              <img
                className="mx-auto block aspect-[4/3] w-full max-w-[420px] rounded-none object-cover object-center md:aspect-square md:rounded-full"
                src={doctorWithPatient}
                alt="Dr. Samuel P. Dizon speaking with a patient"
                loading="lazy"
              />
              <Link className="mx-auto mt-4 flex min-h-11 w-fit items-center gap-2 rounded-[7px] bg-white px-4 py-3 text-sm font-semibold text-[#234d2d] transition-colors hover:bg-[#eef5eb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" to="/about">
                Meet Doc Sam <span aria-hidden="true">→</span>
              </Link>
            </div>
            <div className="order-2 min-w-0 md:col-start-1 md:row-start-2 md:order-none">
              <ul className="m-0 list-none p-0">
                <li className="border-t border-white/30 py-4">
                  <h3 className="mb-1 mt-0 font-serif text-xl font-medium leading-snug text-white">We listen first</h3>
                  <p className="mb-0 text-base leading-[1.6] text-[#e0eadf]">Your visit starts with your concerns, needs, and care priorities.</p>
                </li>
                <li className="border-t border-white/30 py-4">
                  <h3 className="mb-2 mt-0 font-serif text-xl font-medium leading-snug text-white">A range of therapies in one center</h3>
                  <div className="flex flex-wrap gap-2" aria-label="SPDMC therapy categories">
                    {[
                      ["Hydrotherapies & Detoxification", "hydrotherapies-detox"],
                      ["Scrubs & Wraps", "scrubs-wraps"],
                      ["Electrotherapies", "electrotherapies"],
                      ["Bio-Oxidative Therapy", "bio-oxidative-therapy"],
                    ].map(([label, categoryId]) => (
                      <Link
                        className="inline-flex min-h-11 items-center rounded-full bg-white px-3.5 py-2 text-sm font-medium text-[#1F5E37] transition-colors hover:bg-[#e7f0e7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                        key={categoryId}
                        to={`/services#category=${categoryId}`}
                      >
                        {label}
                      </Link>
                    ))}
                  </div>
                </li>
                <li className="border-y border-white/30 py-4">
                  <h3 className="mb-1 mt-0 font-serif text-xl font-medium leading-snug text-white">Health education you can revisit</h3>
                  <p className="mb-3 text-base leading-[1.6] text-[#e0eadf]">Watch Doc Sam explain health topics, then bring your questions to the clinic.</p>
                  {featuredVideo ? (
                    <Link
                      className="group relative block aspect-video w-full max-w-[320px] overflow-hidden rounded-lg bg-[#17472e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                      to={`/video/${featuredVideo._id}`}
                      aria-label={`Watch video: ${featuredVideo.title || "SPDMC health education"}`}
                    >
                      <img className="absolute inset-0 size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" src={featuredVideo.thumbnailUrl} alt="" loading="lazy" />
                      <span className="absolute inset-0 bg-black/20 transition-colors group-hover:bg-black/30" aria-hidden="true" />
                      <span className="absolute inset-0 grid place-items-center" aria-hidden="true">
                        <span className="grid size-12 place-items-center rounded-full bg-white text-[#1F5E37] shadow-lg">
                          <svg className="ml-0.5 size-5" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M8 5.8c0-.8.9-1.3 1.6-.9l10.1 6.2c.7.4.7 1.4 0 1.8L9.6 19.1c-.7.4-1.6-.1-1.6-.9V5.8Z" />
                          </svg>
                        </span>
                      </span>
                    </Link>
                  ) : (
                    <Link className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-white underline decoration-white/70 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white" to="/videos">
                      Browse clinic videos <span aria-hidden="true">→</span>
                    </Link>
                  )}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
      <section className="section w-full bg-[#f7f4ee] px-3 py-8 sm:px-5">
        <div className="mb-6 flex w-full items-end justify-between gap-4">
          <div>
            <small className="text-[11px] font-bold tracking-[0.13em] text-spdmc-dark">LEARN WITH SPDMC</small>
            <h2 className="mb-0 mt-1.5 font-serif text-[clamp(25px,3vw,32px)] font-medium text-[#20372a]">Knowledge for your wellbeing journey.</h2>
          </div>
          <Link to="/videos">Browse all videos →</Link>
        </div>
        <div
          className="-mx-3 mb-5 flex gap-2 overflow-x-auto px-3 pb-1 sm:-mx-5 sm:px-5 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0"
          role="group"
          aria-label="Filter videos by category"
        >
          {["All", ...videoCategories].map((category) => {
            const selected = selectedVideoCategory === category;
            return (
              <button
                className={`shrink-0 rounded-full px-4 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spdmc-green ${selected ? "bg-[#163c23] text-white" : "bg-white text-[#405146] hover:bg-[#e9efdf]"}`}
                key={category}
                type="button"
                aria-pressed={selected}
                onClick={() => setSelectedVideoCategory(category)}
              >
                {category}
              </button>
            );
          })}
        </div>
        {filteredVideos.length === 0 && (
          <p className="mb-4 text-sm text-[#5e554a]">
            {videos.length === 0
              ? "New clinic videos are coming soon."
              : `No videos in ${selectedVideoCategory} yet.`}
          </p>
        )}
        <div className="relative -mx-3 sm:-mx-5 lg:mx-0">
          <div
            ref={videoRailRef}
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-3 pb-3 sm:px-5 lg:px-0"
            role="region"
            aria-roledescription="carousel"
            aria-label="SPDMC video previews"
          >
            {filteredVideos.slice(0, 7).map((video) => (
              <div
                className="w-[84vw] max-w-[380px] shrink-0 snap-start lg:w-[360px] lg:max-w-none"
                key={video._id}
              >
                <VideoCard video={video} layout="overlay" />
              </div>
            ))}
            <Link
              className="group relative grid aspect-[4/5] w-[84vw] max-w-[380px] shrink-0 snap-start place-items-center overflow-hidden rounded-2xl bg-[#e9efdf] p-6 text-center text-[#20372a] shadow-[0_8px_24px_rgba(31,27,22,0.08)] transition-colors hover:bg-[#dfead2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spdmc-green lg:w-[360px] lg:max-w-none"
              to="/videos"
              aria-label="Browse full videos"
            >
              <span className="flex flex-col items-center gap-4">
                <span className="grid size-14 place-items-center rounded-full bg-[#d8edc8] text-[#163c23]">
                  <svg
                    className="size-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 12h14m-6-6 6 6-6 6" />
                  </svg>
                </span>
                <span>
                  <strong className="block text-lg font-semibold">Browse full videos</strong>
                  <span className="mt-2 block text-sm leading-relaxed text-[#5e554a]">
                    Open the full SPDMC video library.
                  </span>
                </span>
              </span>
            </Link>
          </div>
          {!videoRailEdges.start && (
            <button
              className="absolute left-2 top-1/2 z-20 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-[#163c23]/90 text-white shadow-lg transition hover:bg-[#1b7a2e] lg:grid"
              type="button"
              aria-label="Scroll videos left"
              onClick={() => scrollVideoRail(-1)}
            >
              <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
          )}
          {!videoRailEdges.end && (
            <button
              className="absolute right-2 top-1/2 z-20 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-[#163c23]/90 text-white shadow-lg transition hover:bg-[#1b7a2e] lg:grid"
              type="button"
              aria-label="Scroll videos right"
              onClick={() => scrollVideoRail(1)}
            >
              <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          )}
        </div>
      </section>
      <AwarenessPreviewSection />
      <section className="visit grid w-full grid-cols-1 bg-[#f5f9f4] md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] md:py-8" id="visit">
        <div className="relative isolate flex min-h-[280px] w-full items-end overflow-hidden bg-[#163c23] md:min-h-[340px]">
          <img
            className="absolute inset-0 size-full object-cover object-[center_54%]"
            src={clinicLocationImage}
            alt=""
            aria-hidden="true"
            loading="lazy"
          />
          <span className="absolute inset-0 bg-gradient-to-r from-[#102719]/90 via-[#102719]/65 to-[#102719]/20" aria-hidden="true" />
          <div className="relative z-10 mx-auto w-full max-w-[1200px] px-3 py-8 sm:px-5 md:py-12">
            <small className="text-[11px] font-bold tracking-[0.13em] text-white/85">VISIT THE CLINIC</small>
            <h2 className="mb-0 mt-1.5 font-serif text-[clamp(27px,3.2vw,40px)] font-medium leading-tight text-white">Care, close to home.</h2>
            <p className="mb-5 mt-3 max-w-[680px] text-base leading-[1.7] text-white/90">{clinic.address}</p>
            <Link className="inline-flex min-h-11 items-center gap-2 rounded-[7px] bg-white px-4 py-3 text-sm font-semibold text-[#234d2d] shadow-lg transition-colors hover:bg-[#eef5eb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" to="/contact">
              Plan your visit <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
        <div className="mx-auto flex min-w-0 w-full items-center px-3 py-8 sm:px-5 md:px-0">
          <div className="w-full">
            <HoursTable />
          </div>
        </div>
      </section>
    </main>
  );
}
