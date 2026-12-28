import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

const getDisplayName = (story) =>
  String(story.displayName || story.title || "Patient")
    .replace(/^patient story:\s*/i, "")
    .trim();

const getStoryIndexFromHash = (stories) => {
  if (typeof window === "undefined") return 0;
  const storyId = new URLSearchParams(window.location.hash.slice(1)).get("story");
  const index = stories.findIndex((story) => story._id === storyId);
  return index >= 0 ? index : 0;
};

function ArrowIcon({ direction }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5 fill-none stroke-current stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]"
    >
      {direction === "left" ? (
        <path d="M19 12H5m7 7-7-7 7-7" />
      ) : (
        <path d="M5 12h14m-7-7 7 7-7 7" />
      )}
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden="true">
      <path d="M8 5.5v13l10-6.5-10-6.5Z" />
    </svg>
  );
}

function StoryThumbnail({ story }) {
  const vertical = story.orientation === "vertical";
  const [frameReady, setFrameReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const thumbnailSize = vertical ? "h-20 w-[45px]" : "h-[45px] w-20";

  return (
    <span
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-md bg-[#EAF3EC] text-[#1F5E37] ${thumbnailSize}`}
      aria-hidden="true"
    >
      {!failed && story.posterSrc ? (
        <img
          className="absolute inset-0 size-full object-cover"
          src={story.posterSrc}
          alt=""
          onLoad={() => setFrameReady(true)}
          onError={() => setFailed(true)}
        />
      ) : !failed ? (
        <video
          className="pointer-events-none absolute inset-0 size-full object-cover"
          src={`${story.videoSrc}#t=0.5`}
          muted
          playsInline
          preload="metadata"
          onLoadedData={(event) => {
            event.currentTarget.pause();
            setFrameReady(true);
          }}
          onError={() => setFailed(true)}
        />
      ) : null}
      {(!frameReady || failed) && (
        <span className="relative z-10 grid size-full place-items-center bg-[#EAF3EC]">
          <PlayIcon />
        </span>
      )}
    </span>
  );
}

export default function PatientStoriesCarousel({ stories = [] }) {
  const [activeIndex, setActiveIndex] = useState(() =>
    getStoryIndexFromHash(stories),
  );
  const [autoplayIndex, setAutoplayIndex] = useState(null);
  const [transitionPhase, setTransitionPhase] = useState("visible");
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [isAutoMinimized, setIsAutoMinimized] = useState(false);
  const transitionTimerRef = useRef(null);
  const copiedTimerRef = useRef(null);
  const activeIndexRef = useRef(activeIndex);
  const activeVideoRef = useRef(null);
  const stageAreaRef = useRef(null);
  const miniFrameRef = useRef(null);
  const miniDragRef = useRef(null);
  const inlineFrameSizeRef = useRef(null);
  const [miniPosition, setMiniPosition] = useState(null);
  const [stageAreaWidth, setStageAreaWidth] = useState(560);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(
    () => () => {
      window.clearTimeout(transitionTimerRef.current);
      window.clearTimeout(copiedTimerRef.current);
      activeVideoRef.current?.pause();
    },
    [],
  );

  useEffect(() => {
    const syncStoryFromHash = () => {
      const nextIndex = getStoryIndexFromHash(stories);
      if (nextIndex === activeIndexRef.current) return;
      if (activeVideoRef.current) {
        activeVideoRef.current.pause();
        activeVideoRef.current.currentTime = 0;
      }
      activeIndexRef.current = nextIndex;
      setActiveIndex(nextIndex);
      setAutoplayIndex(null);
      setIsAutoMinimized(false);
      setMiniPosition(null);
      setTranscriptOpen(false);
      setTransitionPhase("visible");
    };

    window.addEventListener("hashchange", syncStoryFromHash);
    return () => window.removeEventListener("hashchange", syncStoryFromHash);
  }, [stories]);

  useLayoutEffect(() => {
    const stageArea = stageAreaRef.current;
    if (!stageArea) return undefined;

    const updateWidth = () => {
      setStageAreaWidth(stageArea.getBoundingClientRect().width);
    };
    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(stageArea);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const stageArea = stageAreaRef.current;
    const video = activeVideoRef.current;
    if (!stageArea || !video) return undefined;

    const isMobile = () => window.matchMedia("(max-width: 760px)").matches;
    if (!isMobile()) {
      setIsAutoMinimized(false);
      setMiniPosition(null);
      return undefined;
    }

    let animationFrame = 0;
    const syncMiniPlayer = () => {
      const activeVideo = activeVideoRef.current;
      const stageRect = stageArea.getBoundingClientRect();
      let playerTop;
      let playerHeight;

      if (isAutoMinimized) {
        playerHeight = inlineFrameSizeRef.current?.height;
        if (!playerHeight) return;
        playerTop = stageRect.top + (stageRect.height - playerHeight) / 2;
      } else {
        const playerRect = miniFrameRef.current?.getBoundingClientRect();
        if (!playerRect) return;
        inlineFrameSizeRef.current = { width: playerRect.width, height: playerRect.height };
        playerTop = playerRect.top;
        playerHeight = playerRect.height;
      }

      const viewportHeight = window.visualViewport?.height || window.innerHeight;
      const visibleHeight = Math.max(
        0,
        Math.min(playerTop + playerHeight, viewportHeight) - Math.max(playerTop, 0),
      );
      const visibleRatio = visibleHeight / playerHeight;

      if (!isMobile()) {
        setIsAutoMinimized(false);
        setMiniPosition(null);
      } else if (visibleRatio <= 0.5 && activeVideo && !activeVideo.paused && !activeVideo.ended) {
        setIsAutoMinimized(true);
      } else if (visibleRatio > 0.5 && isAutoMinimized) {
        setIsAutoMinimized(false);
        setMiniPosition(null);
      }
    };
    const scheduleSync = () => {
      if (animationFrame) return;
      animationFrame = window.requestAnimationFrame(() => {
        animationFrame = 0;
        syncMiniPlayer();
      });
    };

    syncMiniPlayer();
    video.addEventListener("play", scheduleSync);
    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", scheduleSync);
    window.visualViewport?.addEventListener("scroll", scheduleSync, { passive: true });
    window.visualViewport?.addEventListener("resize", scheduleSync);
    return () => {
      window.cancelAnimationFrame(animationFrame);
      video.removeEventListener("play", scheduleSync);
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);
      window.visualViewport?.removeEventListener("scroll", scheduleSync);
      window.visualViewport?.removeEventListener("resize", scheduleSync);
    };
  }, [activeIndex, isAutoMinimized]);

  useEffect(() => {
    if (!isAutoMinimized) return undefined;
    const clampPosition = () => {
      const frame = miniFrameRef.current?.getBoundingClientRect();
      if (!frame) return;
      const viewportWidth = window.visualViewport?.width || window.innerWidth;
      const viewportHeight = window.visualViewport?.height || window.innerHeight;
      setMiniPosition((position) => {
        const current = position || {
          left: viewportWidth - frame.width - 12,
          top: viewportHeight - frame.height - 12,
        };
        return {
          left: Math.max(8, Math.min(current.left, viewportWidth - frame.width - 8)),
          top: Math.max(8, Math.min(current.top, viewportHeight - frame.height - 8)),
        };
      });
    };
    clampPosition();
    window.addEventListener("resize", clampPosition);
    window.visualViewport?.addEventListener("resize", clampPosition);
    return () => {
      window.removeEventListener("resize", clampPosition);
      window.visualViewport?.removeEventListener("resize", clampPosition);
    };
  }, [isAutoMinimized]);

  if (!stories.length) return null;

  const activeStory = stories[activeIndex % stories.length];
  const isVertical = activeStory.orientation === "vertical";
  const hasKnownOrientation =
    activeStory.orientation === "vertical" ||
    activeStory.orientation === "horizontal";
  const stageWidth = Math.min(stageAreaWidth, isVertical ? 337.5 : 560);
  const stageHeight = stageWidth * (isVertical ? 16 / 9 : 9 / 16);
  const isMobileMinimized = isAutoMinimized && window.matchMedia("(max-width: 760px)").matches;
  const miniStageWidth = isVertical
    ? Math.min(stageWidth, 132)
    : Math.min(stageWidth, 240);
  const miniStageHeight = isVertical
    ? Math.min(miniStageWidth * 16 / 9, window.innerHeight * 0.38)
    : miniStageWidth * 9 / 16;

  const startMiniDrag = (event) => {
    if (event.target.closest("button") || (event.pointerType === "mouse" && event.button !== 0)) return;
    const rect = miniFrameRef.current?.getBoundingClientRect();
    if (!rect) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    miniDragRef.current = {
      pointerId: event.pointerId,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
      width: rect.width,
      height: rect.height,
    };
  };

  const moveMini = (event) => {
    const drag = miniDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const left = Math.max(8, Math.min(window.innerWidth - drag.width - 8, event.clientX - drag.offsetX));
    const top = Math.max(8, Math.min(window.innerHeight - drag.height - 8, event.clientY - drag.offsetY));
    if (miniFrameRef.current) {
      miniFrameRef.current.style.left = `${left}px`;
      miniFrameRef.current.style.top = `${top}px`;
    }
  };

  const endMiniDrag = (event) => {
    if (miniDragRef.current?.pointerId !== event.pointerId) return;
    const rect = miniFrameRef.current?.getBoundingClientRect();
    if (rect) setMiniPosition({ left: rect.left, top: rect.top });
    miniDragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const activeStoryNumber = activeStory.storyNumber || activeIndex + 1;
  const animationClass =
    transitionPhase === "visible"
      ? "translate-y-0 opacity-100"
      : transitionPhase === "exit"
        ? "-translate-y-3 opacity-0"
        : "translate-y-3 opacity-0";

  const changeStory = (requestedIndex, shouldAutoplay = false) => {
    if (stories.length < 2) return;

    const nextIndex = (requestedIndex + stories.length) % stories.length;
    if (nextIndex === activeIndexRef.current) return;

    if (activeVideoRef.current) {
      activeVideoRef.current.pause();
      activeVideoRef.current.currentTime = 0;
    }
    setIsAutoMinimized(false);
    setMiniPosition(null);

    window.clearTimeout(transitionTimerRef.current);
    setTranscriptOpen(false);
    setLinkCopied(false);
    setTransitionPhase("exit");
    transitionTimerRef.current = window.setTimeout(() => {
      activeIndexRef.current = nextIndex;
      setActiveIndex(nextIndex);
      setAutoplayIndex(shouldAutoplay ? nextIndex : null);
      setTransitionPhase("enter");
      window.requestAnimationFrame(() => setTransitionPhase("visible"));
    }, 200);
  };

  const copyStoryLink = async () => {
    const storyUrl = new URL(window.location.href);
    storyUrl.hash = `story=${encodeURIComponent(activeStory._id)}`;

    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard unavailable");
      }
      await navigator.clipboard.writeText(storyUrl.toString());
    } catch {
      const field = document.createElement("textarea");
      field.value = storyUrl.toString();
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      const copied = document.execCommand("copy");
      field.remove();
      if (!copied) return;
    }

    setLinkCopied(true);
    window.clearTimeout(copiedTimerRef.current);
    copiedTimerRef.current = window.setTimeout(() => setLinkCopied(false), 1800);
  };

  return (
    <section
      className="patient-experiences-carousel w-full px-0 py-10 md:py-14"
      aria-label="Patient story videos"
    >
      <div className={`mx-auto grid w-full max-w-[1680px] ${isVertical ? "grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]" : "grid-cols-1"} items-start gap-3 px-3 sm:gap-4 sm:px-6 md:grid-cols-[minmax(0,560px)_minmax(0,1fr)] md:items-center md:gap-10 lg:px-8`}>
        <div className="flex w-full flex-col items-center">
          <div
            ref={stageAreaRef}
            className="flex min-h-0 w-full items-center justify-center md:min-h-[600px]"
            style={isMobileMinimized ? { minHeight: `${stageHeight}px` } : undefined}
          >
            <div
              ref={miniFrameRef}
              className={`${isMobileMinimized ? `fixed z-[70] ${miniPosition ? "" : "bottom-[max(12px,env(safe-area-inset-bottom))] right-3"} rounded-xl border border-white/25 bg-[#10241a] shadow-[0_12px_36px_rgba(0,0,0,0.3)]` : "relative rounded-[20px]"} isolate overflow-hidden transition-[width,height] duration-200 ease-in-out motion-reduce:transition-none`}
              style={{
                width: `${isMobileMinimized ? miniStageWidth : stageWidth}px`,
                height: `${isMobileMinimized ? miniStageHeight : stageHeight}px`,
                maxWidth: isMobileMinimized ? "calc(100vw - 24px)" : "100%",
                maxHeight: isMobileMinimized ? `${window.innerHeight * 0.38}px` : isVertical ? "600px" : undefined,
                aspectRatio: isMobileMinimized ? undefined : isVertical ? "9 / 16" : "16 / 9",
                ...(isMobileMinimized && miniPosition
                  ? { left: `${miniPosition.left}px`, top: `${miniPosition.top}px`, right: "auto", bottom: "auto" }
                  : {}),
              }}
            >
              {!hasKnownOrientation && activeStory.posterSrc && (
                <img
                  className="pointer-events-none absolute inset-0 z-0 size-full scale-110 rounded-[20px] object-cover opacity-60 blur-[24px]"
                  src={activeStory.posterSrc}
                  alt=""
                  aria-hidden="true"
                />
              )}
              <video
                key={activeStory._id || activeStory.videoSrc}
                ref={activeVideoRef}
                className={`relative z-10 block size-full rounded-[20px] object-contain shadow-[0_12px_36px_rgba(20,45,30,0.18)] transition-[transform,opacity] duration-200 ease-in-out motion-reduce:transition-none ${animationClass}`}
                src={activeStory.videoSrc}
                poster={activeStory.posterSrc || undefined}
                title={getDisplayName(activeStory)}
                controls
                playsInline
                preload="metadata"
                autoPlay={autoplayIndex === activeIndex}
                onEnded={() =>
                  changeStory(activeIndexRef.current + 1, true)
                }
              >
                {(activeStory.captions || []).map((caption) => (
                  <track
                    key={caption.src}
                    kind="captions"
                    src={caption.src}
                    srcLang={caption.language || "en"}
                    label={caption.label || "Captions"}
                    default={Boolean(caption.default)}
                  />
                ))}
                Your browser does not support HTML video.
              </video>
              {isMobileMinimized && (
                <div
                  className="absolute inset-x-0 top-0 z-20 flex h-9 touch-none cursor-grab select-none items-center justify-between bg-[#10241a]/90 px-2 text-white active:cursor-grabbing"
                  role="toolbar"
                  aria-label="Patient video mini player controls"
                  onPointerDown={startMiniDrag}
                  onPointerMove={moveMini}
                  onPointerUp={endMiniDrag}
                  onPointerCancel={endMiniDrag}
                >
                  <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.08em]" aria-hidden="true">
                    <span className="grid grid-cols-2 gap-0.5">
                      <span className="size-1 rounded-full bg-white/80" />
                      <span className="size-1 rounded-full bg-white/80" />
                      <span className="size-1 rounded-full bg-white/80" />
                      <span className="size-1 rounded-full bg-white/80" />
                      <span className="size-1 rounded-full bg-white/80" />
                      <span className="size-1 rounded-full bg-white/80" />
                    </span>
                    Drag
                  </span>
                  <span className="flex items-center gap-1">
                    <button
                      className="grid size-8 place-items-center rounded-full bg-[#163c23]/90 text-sm font-semibold text-white shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                      type="button"
                      aria-label="Return to patient video"
                      onClick={() => stageAreaRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })}
                    >
                      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 fill-none stroke-current stroke-[2] [stroke-linecap:round] [stroke-linejoin:round]">
                        <path d="M12 19V5m-7 7 7-7 7 7" />
                      </svg>
                    </button>
                    <button
                      className="grid size-8 place-items-center rounded-full bg-white/10 text-sm font-semibold text-white shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                      type="button"
                      aria-label="Close patient video"
                      onClick={() => {
                        activeVideoRef.current?.pause();
                        setIsAutoMinimized(false);
                        setMiniPosition(null);
                      }}
                    >
                      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 fill-none stroke-current stroke-[2] [stroke-linecap:round] [stroke-linejoin:round]">
                        <path d="m6 6 12 12M18 6 6 18" />
                      </svg>
                    </button>
                  </span>
                </div>
              )}
            </div>
          </div>

          {stories.length >= 3 && (
            <div className="mt-3 flex items-center justify-center gap-3">
              <button
                className="inline-flex size-10 items-center justify-center rounded-full border border-[#d2dfd4] bg-white text-[#1f5e37] shadow-sm transition hover:bg-[#edf4ee] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f5e37] motion-reduce:transition-none"
                type="button"
                aria-label="Previous patient story"
                onClick={() => changeStory(activeIndexRef.current - 1)}
              >
                <ArrowIcon direction="left" />
              </button>
              <button
                className="inline-flex size-10 items-center justify-center rounded-full bg-[#1f5e37] text-white shadow-sm transition hover:bg-[#17492b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f5e37] motion-reduce:transition-none"
                type="button"
                aria-label="Next patient story"
                onClick={() => changeStory(activeIndexRef.current + 1)}
              >
                <ArrowIcon direction="right" />
              </button>
            </div>
          )}

        </div>

        <aside
          className="w-full max-w-[560px] self-start space-y-3 sm:space-y-4 md:self-center md:space-y-6"
          aria-label="Patient story details"
        >
          <div className="space-y-3 sm:space-y-4 md:space-y-6">
            <div className="space-y-1.5 md:space-y-2">
              <p className="m-0 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#16803a]">
                Patient story {activeStoryNumber} of {stories.length}
              </p>
              <h2 className="m-0 font-serif text-[22px] font-medium leading-tight text-[#203b2b] sm:text-[26px] md:text-[40px]">
                {getDisplayName(activeStory)}
              </h2>
            </div>

            <p className="m-0 text-[13px] leading-[1.5] text-[#3B4A42] sm:text-[15px] md:text-[17px] md:leading-[1.6]">
              A patient shares their experience with SPDMC.
            </p>

            {stories.length > 1 && (
              <div className="space-y-3">
                <h3 className="m-0 text-sm font-semibold text-[#203b2b]">
                  More patient stories
                </h3>
                <div className="space-y-2">
                  {stories.map((story, index) => {
                    const isActive = index === activeIndex;
                    return (
                      <button
                        key={story._id || story.videoSrc}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl p-2 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f5e37] motion-reduce:transition-none ${isActive ? "bg-[#EAF3EC] text-[#1f5e37]" : "text-[#3B4A42] hover:bg-[#EAF3EC]"}`}
                        type="button"
                        aria-current={isActive ? "true" : undefined}
                        onClick={() => changeStory(index)}
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <StoryThumbnail story={story} />
                          <span className="min-w-0">
                            <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#16803a]">
                              Patient story {story.storyNumber || index + 1}
                            </span>
                            <span className="mt-1 block truncate text-sm font-semibold">
                              {getDisplayName(story)}
                            </span>
                          </span>
                        </span>
                        {isActive && (
                          <span className="shrink-0 rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-[#1f5e37]">
                            Playing
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {(activeStory.language?.trim() || activeStory.hasCaptions) && (
              <div className="flex flex-wrap gap-2">
                {activeStory.language?.trim() && (
                  <span className="rounded-full bg-[#EAF3EC] px-3 py-1.5 text-[13px] text-[#3B4A42]">
                    {activeStory.language}
                  </span>
                )}
                {activeStory.hasCaptions && (
                  <span className="rounded-full bg-[#EAF3EC] px-3 py-1.5 text-[13px] text-[#3B4A42]">
                    Captions available
                  </span>
                )}
              </div>
            )}

            {activeStory.pullQuote?.trim() && (
              <blockquote className="m-0 border-l-[3px] border-[#16803a] pl-4">
                <p className="m-0 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#16803a]">
                  In their words
                </p>
                <p className="mb-0 mt-2 font-serif text-xl italic leading-relaxed text-[#203b2b]">
                  {activeStory.pullQuote}
                </p>
              </blockquote>
            )}

            {activeStory.transcript?.trim() && (
              <div className="hidden md:block">
                <button
                  className="inline-flex min-h-11 items-center gap-2 text-base font-semibold text-[#1f5e37] underline decoration-[#9bb9a0] underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f5e37]"
                  type="button"
                  aria-expanded={transcriptOpen}
                  aria-controls={`story-transcript-desktop-${activeStory._id}`}
                  onClick={() => setTranscriptOpen((open) => !open)}
                >
                  {transcriptOpen ? "Hide transcript" : "View transcript"}
                  <span aria-hidden="true">{transcriptOpen ? "−" : "+"}</span>
                </button>
                <div
                  className={`grid overflow-hidden transition-[grid-template-rows] duration-200 ease-in-out motion-reduce:transition-none ${transcriptOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                  id={`story-transcript-desktop-${activeStory._id}`}
                  aria-hidden={!transcriptOpen}
                >
                  <div className="min-h-0 overflow-hidden">
                    <p className="mt-4 mb-0 max-h-[260px] overflow-y-auto whitespace-pre-wrap text-[16px] leading-[1.7] text-[#3B4A42]">
                      {activeStory.transcript}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="hidden flex-wrap items-center gap-3 md:flex">
              <Link
                className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#1f5e37] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#17492b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f5e37] motion-reduce:transition-none"
                to="/contact"
              >
                Ask the clinic
              </Link>
              <Link
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[#b9d0bd] px-4 py-2.5 text-sm font-semibold text-[#1f5e37] transition-colors hover:bg-[#EAF3EC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f5e37] motion-reduce:transition-none"
                to="/services"
              >
                Explore services
              </Link>
              <button
                className="inline-flex min-h-11 items-center px-1 py-2.5 text-sm font-semibold text-[#1f5e37] underline decoration-[#9bb9a0] underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f5e37]"
                type="button"
                onClick={copyStoryLink}
              >
                Copy link
              </button>
              <span className="text-sm text-[#3B4A42]" aria-live="polite">
                {linkCopied ? "Link copied" : ""}
              </span>
            </div>
          </div>

        </aside>

        {activeStory.transcript?.trim() && (
          <div className="col-span-full w-full md:hidden">
            <button
              className="flex min-h-11 w-full items-center justify-between rounded-lg border border-[#cfe0d0] bg-[#f6faf6] px-3 text-left text-sm font-semibold text-[#1f5e37] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f5e37]"
              type="button"
              aria-expanded={transcriptOpen}
              aria-controls={`story-transcript-mobile-${activeStory._id}`}
              onClick={() => setTranscriptOpen((open) => !open)}
            >
              {transcriptOpen ? "Hide transcript" : "View transcript"}
              <span aria-hidden="true">{transcriptOpen ? "−" : "+"}</span>
            </button>
            <div
              className={`grid overflow-hidden transition-[grid-template-rows] duration-200 ease-in-out motion-reduce:transition-none ${transcriptOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
              id={`story-transcript-mobile-${activeStory._id}`}
              aria-hidden={!transcriptOpen}
            >
              <div className="min-h-0 overflow-hidden">
                <p className="mt-3 mb-0 max-h-[260px] overflow-y-auto whitespace-pre-wrap text-[14px] leading-[1.65] text-[#3B4A42]">
                  {activeStory.transcript}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="col-span-full flex flex-wrap items-center gap-2 md:hidden">
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#1f5e37] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#17492b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f5e37]"
            to="/contact"
          >
            Ask the clinic
          </Link>
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[#b9d0bd] px-3 py-2 text-xs font-semibold text-[#1f5e37] transition-colors hover:bg-[#EAF3EC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f5e37]"
            to="/services"
          >
            Explore services
          </Link>
          <button
            className="inline-flex min-h-11 items-center justify-center px-2 py-2 text-xs font-semibold text-[#1f5e37] underline decoration-[#9bb9a0] underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f5e37]"
            type="button"
            onClick={copyStoryLink}
          >
            Copy link
          </button>
          <span className="text-xs text-[#3B4A42]" aria-live="polite">
            {linkCopied ? "Link copied" : ""}
          </span>
        </div>
      </div>
    </section>
  );
}
