import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import clinicSign from "../assets/Green SPDMC Medical Clinic Sign.png";
import spdmcLogo from "../assets/Short_Logo.png";
import useBodyScrollLock from "../hooks/useBodyScrollLock";
import ContactCallout from "../components/layout/ContactCallout";
import ExpandableCategoryFilters from "../components/layout/ExpandableCategoryFilters";
import SearchField from "../components/layout/SearchField";
import FloatingSearchOverlay from "../components/layout/FloatingSearchOverlay";
import useFloatingSearch from "../hooks/useFloatingSearch";

export default function HealthAwarenessPage() {
  const [posts, setPosts] = useState([]);
  const [category, setCategory] = useState("All topics");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [captionExpanded, setCaptionExpanded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { searchRowRef, isSearchFloating } = useFloatingSearch();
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

  useEffect(() => {
    if (!selected) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [selected]);

  const categories = useMemo(
    () => ["All topics", ...new Set(posts.map((post) => post.category))],
    [posts],
  );
  const normalizedSearch = search.trim().toLowerCase();
  const visiblePosts = posts.filter((post) => {
    const matchesCategory = category === "All topics" || post.category === category;
    const searchableText = `${post.title || ""} ${post.description || ""} ${post.category || ""} ${post.altText || ""}`.toLowerCase();
    return matchesCategory && searchableText.includes(normalizedSearch);
  });

  return (
    <>
    <main className="awareness-page min-h-[65vh] w-full">
      <header className="relative isolate -mt-[80px] overflow-hidden bg-[#1F5E37] px-3 pt-[96px] pb-10 text-center text-white sm:px-5 md:-mt-[88px] md:pt-[112px] md:pb-12">
        <img
          className="pointer-events-none absolute inset-0 size-full scale-105 object-cover object-center blur-[2px]"
          src={clinicSign}
          alt=""
          aria-hidden="true"
        />
        <span className="pointer-events-none absolute inset-0 bg-[#1F5E37]/75 backdrop-blur-[2px]" aria-hidden="true" />
        <div className="relative z-10 mx-auto w-full">
          <small className="text-[11px] font-medium text-white/80 md:text-[13px]">Health awareness</small>
          <h1 className="mx-auto my-2 w-full font-serif text-[clamp(24px,5vw,52px)] font-medium leading-[1.1] tracking-[-0.03em] text-white">
            Helpful knowledge, <em>shared visually.</em>
          </h1>
        </div>
        <nav aria-label="Breadcrumb" className="absolute bottom-3 left-3 z-10 text-left text-[11px] text-white/80 sm:bottom-4 sm:left-5">
          <Link className="transition-colors hover:text-white" to="/">Home</Link>
          <span className="px-2 text-white/60" aria-hidden="true">/</span>
          <span className="font-medium text-white" aria-current="page">Health gallery</span>
        </nav>
      </header>

      <section className="px-3 py-8 sm:px-5 md:py-10">

      <div className="mb-4 flex flex-col gap-2 sm:gap-3 md:mb-6 lg:flex-row lg:items-center" ref={searchRowRef}>
        <SearchField
          ariaLabel="Search health guides"
          placeholder="Search health guides"
          value={search}
          tabIndex={isSearchFloating ? -1 : 0}
          hidden={isSearchFloating}
          onChange={(event) => setSearch(event.target.value)}
        />
      {categories.length > 1 && (
        <ExpandableCategoryFilters
          ariaLabel="Filter gallery by topic"
          items={categories.map((item) => ({ value: item, label: item }))}
          value={category}
          onChange={setCategory}
        />
      )}
      </div>
      {isSearchFloating && (
        <FloatingSearchOverlay
          ariaLabel="Search health guides"
          placeholder="Search health guides"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      )}

      {loading && <p className="py-8 text-[#6e7a72]">Loading health awareness posts…</p>}
      {error && (
        <p className="py-8 text-[#6e7a72]" role="alert">
          {error}
        </p>
      )}
      {!loading && !error && visiblePosts.length === 0 && (
        <div className="grid justify-items-center rounded-2xl bg-[#f5f9f4] px-6 py-12 text-center">
          <span aria-hidden="true">✳</span>
          <h2 className="mt-3 font-serif text-2xl font-medium text-spdmc-dark">
            {posts.length === 0 ? "New health guides are on the way" : "No matching health guides found"}
          </h2>
          <p className="text-sm text-[#6e7a72]">
            {posts.length === 0 ? "Published infographics from the clinic will appear here." : "Try another search or topic filter."}
          </p>
        </div>
      )}

      {visiblePosts.length > 0 && (
        <div className="grid grid-cols-1 gap-[22px] md:grid-cols-2 xl:grid-cols-3">
          {visiblePosts.map((post) => (
            <button
              className="awareness-card group flex min-w-0 cursor-pointer flex-col overflow-hidden rounded-[13px] border border-[#e8eee9] bg-white p-0 text-left transition duration-200 hover:-translate-y-[3px] hover:shadow-[0_12px_30px_rgba(24,65,35,0.1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spdmc-green"
              key={post._id}
              type="button"
              onClick={() => {
                setSelected(post);
                setCaptionExpanded(false);
              }}
              aria-label={`View infographic: ${post.title}`}
            >
              <span className="relative block overflow-hidden bg-[#f3f7f3]">
                <img className="block h-[300px] w-full object-contain transition duration-300 group-hover:scale-[1.025]" src={post.imageUrl} alt={post.altText} loading="lazy" />
                <span className="absolute right-3 bottom-3 rounded-full bg-black/80 px-3 py-2 text-[11px] text-white">View guide</span>
              </span>
              <span className="flex flex-col items-start gap-2 p-4 pb-5">
                <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-spdmc-dark">{post.category}</span>
                <strong className="text-[17px] leading-[1.35]">{post.title}</strong>
                {post.description && (
                  <span className="line-clamp-3 text-[13px] leading-relaxed text-[#6e7a72]">{post.description}</span>
                )}
              </span>
            </button>
          ))}
        </div>
      )}
      </section>

      {selected && (
        <div
          className="fixed inset-0 z-[1000] grid place-items-center overflow-auto overscroll-contain bg-[#0c140ec7] p-6 max-[760px]:overflow-hidden max-[760px]:p-0"
          role="presentation"
          onMouseDown={(event) =>
            event.target === event.currentTarget && setSelected(null)
          }
        >
          <section
            className="relative mx-auto grid min-h-0 h-[min(92dvh,1000px)] max-h-[calc(100dvh-48px)] w-full max-w-[1480px] grid-cols-[minmax(0,1.5fr)_minmax(300px,0.8fr)] grid-rows-[minmax(0,1fr)] overflow-hidden rounded-2xl border border-[#e8eee9] bg-white shadow-[0_18px_50px_rgba(24,65,35,0.1)] max-[900px]:h-[min(86dvh,900px)] max-[900px]:max-h-[calc(100dvh-48px)] max-[900px]:grid-cols-1 max-[900px]:grid-rows-[minmax(0,1.15fr)_minmax(0,0.85fr)] max-[760px]:h-dvh max-[760px]:max-h-dvh max-[760px]:w-screen max-[760px]:grid-rows-[minmax(0,1fr)_minmax(180px,34dvh)] max-[760px]:rounded-none max-[760px]:border-0"
            role="dialog"
            aria-modal="true"
            aria-labelledby="awareness-modal-title"
          >
            <button
              className="absolute top-3 right-3 z-10 grid size-10 place-items-center rounded-full border border-black/10 bg-white/90 text-2xl text-[#21352a] shadow-md hover:bg-white"
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close infographic"
            >
              ×
            </button>
            <div className="grid h-full min-h-0 min-w-0 place-items-center overflow-hidden bg-[#10241a] p-[clamp(16px,2.5vw,30px)] max-[900px]:p-[14px] max-[760px]:px-3 max-[760px]:py-4">
              <img
                className="block h-auto w-auto max-w-full object-contain max-[900px]:h-full max-[900px]:w-full"
                style={{ maxHeight: "min(calc(92dvh - 108px), 940px)" }}
                src={selected.imageUrl}
                alt={selected.altText}
              />
            </div>
            <div className="awareness-modal-copy min-h-0 min-w-0 h-full overflow-y-auto overscroll-contain border-l border-[#e8eee9] p-[clamp(24px,3vw,42px)] max-[900px]:mx-auto max-[900px]:h-full max-[900px]:w-full max-[900px]:max-w-[900px] max-[900px]:border-l-0 max-[900px]:border-t max-[900px]:p-6 max-[760px]:max-w-none max-[760px]:px-5 max-[760px]:pt-6 max-[760px]:pb-[max(24px,env(safe-area-inset-bottom))]">
              <div className="mb-6 flex items-center gap-3 border-b border-[#e8eee9] pb-[17px]">
                <img className="size-[46px] shrink-0 rounded-full border border-[#e2ece3] bg-[#f5faf5] object-contain p-1" src={spdmcLogo} alt="SPDMC" />
                <span>
                  <strong className="block text-[13px] text-[#21352a]">Samuel P. Dizon Medical Clinic</strong>
                  <small className="text-[11px] leading-relaxed text-[#6e7a72]">Integrative Medicine &amp; Wellness Center</small>
                </span>
              </div>
              <small className="mb-2.5 inline-block text-xs font-bold uppercase tracking-[0.05em] text-spdmc-green">{selected.category}</small>
              <h2 className="mb-4 mt-0 font-serif text-[clamp(28px,3.4vw,40px)] font-medium leading-[1.15] text-spdmc-dark" id="awareness-modal-title">{selected.title}</h2>
              {selected.description && (
                <>
                  <p className={`whitespace-pre-line leading-[1.75] text-[#6e7a72] ${captionExpanded ? "" : "line-clamp-3 overflow-hidden"}`}>
                    {selected.description}
                  </p>
                  {selected.description.length > 180 && (
                    <button
                      className="mt-2 border-0 bg-transparent p-0 text-sm font-semibold text-spdmc-dark underline underline-offset-2"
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
    <ContactCallout />
    </>
  );
}
