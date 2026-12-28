import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { api } from "../../api/client";
import VideoPlayer from "../../components/videos/VideoPlayer";
import { detectMediaLink } from "../../utils/mediaLink";
import spdmcLogo from "../../assets/Short_Logo.png";
import useBodyScrollLock from "../../hooks/useBodyScrollLock";
export default function VideoPreviewHost() {
  const location = useLocation();
  const navigate = useNavigate();
  const videoRouteId = location.pathname.match(/^\/video\/([^/]+)\/?$/)?.[1];
  const [v, setV] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [pendingVideoId, setPendingVideoId] = useState(null);
  const [pendingVideo, setPendingVideo] = useState(null);
  const [pendingVideoLoading, setPendingVideoLoading] = useState(false);
  const [pendingVideoError, setPendingVideoError] = useState("");
  const [pendingDescriptionExpanded, setPendingDescriptionExpanded] = useState(false);
  const [autoplayVideoId, setAutoplayVideoId] = useState(null);
  const [isMinimized, setIsMinimized] = useState(false);
  const [miniPosition, setMiniPosition] = useState(null);
  const [miniScale, setMiniScale] = useState(1);
  const [miniSourceSize, setMiniSourceSize] = useState(null);
  const miniPlayerRef = useRef(null);
  const playerRef = useRef(null);
  const dragState = useRef(null);
  const resizeState = useRef(null);
  const requestedVideoId = useRef(null);
  const restoreRequested = useRef(false);
  const restoreAnimationStartRect = useRef(null);
  const currentVideo = useRef(v);
  const minimizedState = useRef(isMinimized);
  currentVideo.current = v;
  minimizedState.current = isMinimized;
  useBodyScrollLock(
    (Boolean(v) && !isMinimized) ||
      Boolean(pendingVideoId || pendingVideo || pendingVideoLoading || pendingVideoError),
  );

  useEffect(() => {
    if (!isMinimized || !v) return undefined;
    const interceptVideoLinks = (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) return;
      const anchor = event.target instanceof Element
        ? event.target.closest('a[href]')
        : null;
      if (!anchor) return;
      const targetUrl = new URL(anchor.href, window.location.href);
      if (targetUrl.origin !== window.location.origin) return;
      const targetId = targetUrl.pathname.match(/^\/video\/([^/]+)\/?$/)?.[1];
      if (!targetId) return;

      event.preventDefault();
      event.stopPropagation();
      if (targetId === v._id) {
        restorePreview();
        return;
      }
      setPendingVideo(null);
      setPendingVideoError("");
      setPendingDescriptionExpanded(false);
      setPendingVideoId(decodeURIComponent(targetId));
    };
    document.addEventListener("click", interceptVideoLinks, true);
    return () => document.removeEventListener("click", interceptVideoLinks, true);
  }, [isMinimized, v]);

  useEffect(() => {
    if (!pendingVideoId) return undefined;
    let active = true;
    const controller = new AbortController();
    setPendingVideoLoading(true);
    api
      .get(`/videos/${pendingVideoId}`, { signal: controller.signal })
      .then(({ data }) => {
        if (active) setPendingVideo(data.video);
      })
      .catch((error) => {
        if (!active || error.code === "ERR_CANCELED") return;
        setPendingVideoError(
          error.response?.data?.message ||
            "We could not load this video. Please try again.",
        );
      })
      .finally(() => {
        if (active) setPendingVideoLoading(false);
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [pendingVideoId]);

  useLayoutEffect(() => {
    const startRect = restoreAnimationStartRect.current;
    if (isMinimized || !startRect) return;
    restoreAnimationStartRect.current = null;

    const element = miniPlayerRef.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const endRect = element.getBoundingClientRect();
    if (!endRect.width || !endRect.height) return;
    element.animate(
      [
        {
          transform: `translate(${startRect.left - endRect.left}px, ${startRect.top - endRect.top}px) scale(${startRect.width / endRect.width}, ${startRect.height / endRect.height})`,
          transformOrigin: "top left",
        },
        { transform: "translate(0, 0) scale(1, 1)", transformOrigin: "top left" },
      ],
      { duration: 380, easing: "cubic-bezier(0.2, 0.75, 0.25, 1)" },
    );
  }, [isMinimized, location.pathname]);

  const clearPreview = () => {
    restoreRequested.current = false;
    requestedVideoId.current = null;
    setV(null);
    setLoading(false);
    setLoadError("");
    setIsMinimized(false);
    setMiniPosition(null);
    setMiniScale(1);
    setMiniSourceSize(null);
  };
  const closePreview = () => {
    if (isMinimized && !videoRouteId) {
      clearPreview();
      return;
    }
    const closeTo =
      location.state?.backgroundLocation || location.state?.from || "/videos";
    const closeToState =
      typeof closeTo === "object" && closeTo !== null ? closeTo.state || {} : {};
    clearPreview();
    if (videoRouteId) {
      requestedVideoId.current = videoRouteId;
      navigate(closeTo, {
        state: { ...closeToState, preserveScrollPosition: true },
      });
    }
  };

  useEffect(() => {
    let active = true;
    if (!videoRouteId) {
      if (!minimizedState.current && !restoreRequested.current) {
        requestedVideoId.current = null;
        setV(null);
        setLoading(false);
        setLoadError("");
        setMiniPosition(null);
        setMiniScale(1);
        setMiniSourceSize(null);
      } else if (requestedVideoId.current !== currentVideo.current?._id) {
        requestedVideoId.current = null;
      }
      return () => {
        active = false;
      };
    }
    if (currentVideo.current?._id === videoRouteId) {
      if (restoreRequested.current) {
        restoreRequested.current = false;
        setIsMinimized(false);
        setMiniPosition(null);
      }
      return () => {
        active = false;
      };
    }
    requestedVideoId.current = videoRouteId;
    setLoading(true);
    setLoadError("");
    setV(null);
    setIsMinimized(false);
    setMiniPosition(null);
    setMiniScale(1);
    setMiniSourceSize(null);
    const controller = new AbortController();
    api
      .get(`/videos/${videoRouteId}`, { signal: controller.signal })
      .then((r) => {
        if (active) setV(r.data.video);
      })
      .catch((error) => {
        if (!active || error.code === "ERR_CANCELED") return;
        setV(null);
        setLoadError(
          error.code === "ECONNABORTED"
            ? "The video request timed out. Check your connection and try again."
            : error.response?.data?.message ||
                "We could not load this video. Please try again.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [videoRouteId, retryCount]);

  useEffect(() => {
    if (!v) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") closePreview();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [v, isMinimized, videoRouteId, location.state, navigate]);

  useEffect(() => {
    if (!isMinimized || !miniPosition || !miniPlayerRef.current) return;
    const clampMiniPosition = () => {
      const rect = miniPlayerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const viewportWidth = window.visualViewport?.width || window.innerWidth;
      const viewportHeight = window.visualViewport?.height || window.innerHeight;
      setMiniPosition((position) => {
        if (!position) return position;
        const next = {
          left: Math.max(8, Math.min(position.left, viewportWidth - rect.width - 8)),
          top: Math.max(8, Math.min(position.top, viewportHeight - rect.height - 8)),
        };
        return next.left === position.left && next.top === position.top
          ? position
          : next;
      });
    };
    clampMiniPosition();
    window.addEventListener("resize", clampMiniPosition);
    window.visualViewport?.addEventListener("resize", clampMiniPosition);
    return () => {
      window.removeEventListener("resize", clampMiniPosition);
      window.visualViewport?.removeEventListener("resize", clampMiniPosition);
    };
  }, [isMinimized, miniScale]);
  if (!videoRouteId && !isMinimized) return null;
  if (loading)
    return (
      <div className="fixed inset-0 z-[1000] grid place-items-center overflow-auto overscroll-contain bg-[#0c140ec7] p-6">
        <section
          className="relative grid min-h-[150px] w-[min(440px,calc(100vw-32px))] content-center justify-items-center gap-2.5 rounded-[14px] border border-[#dcebe0] bg-gradient-to-br from-white to-[#f0f8f1] px-7 py-9 text-center text-[#21352a]"
          role="dialog"
          aria-modal="true"
          aria-live="polite"
        >
          <div className="relative mb-[5px] grid size-[86px] place-items-center" aria-hidden="true">
            <span className="absolute inset-0 animate-spin rounded-full border-[3px] border-[#dcebe0] border-t-spdmc-green border-r-spdmc-dark" />
            <img className="size-[52px] animate-pulse object-contain" src={spdmcLogo} alt="" />
          </div>
          <strong className="text-[15px] font-semibold text-spdmc-dark">Preparing your video</strong>
          <p className="m-0 text-[13px] text-[#6e7a72]">Please wait while the clinic video loads.</p>
        </section>
      </div>
    );
  if (!v)
    return (
      <div className="fixed inset-0 z-[1000] grid place-items-center overflow-auto overscroll-contain bg-[#0c140ec7] p-6">
        <section className="relative grid min-h-[150px] w-[min(440px,calc(100vw-32px))] content-center justify-items-center gap-3 rounded-[14px] border border-[#e8eee9] bg-white p-8 text-center text-[#21352a]" role="dialog" aria-modal="true">
          <button className="absolute top-3 right-3 grid size-[38px] place-items-center rounded-full border border-[#e2ece3] bg-[#f0f6f0] text-[25px] leading-none text-[#152b1c]" type="button" aria-label="Close video preview" onClick={closePreview}>
            ×
          </button>
          <p className="m-0">{loadError || "Video not found."}</p>
          <button
            className="cursor-pointer rounded-lg border border-spdmc-green bg-spdmc-green px-4 py-[9px] font-semibold text-white hover:bg-spdmc-dark"
            type="button"
            onClick={() => {
              setLoading(true);
              setRetryCount((count) => count + 1);
            }}
          >
            Try again
          </button>
          <Link className="text-spdmc-green" to="/videos" onClick={clearPreview}>Return to library</Link>
        </section>
      </div>
    );
  const media = detectMediaLink(v.videoUrl);
  const isPortrait =
    v.orientation === "portrait" ||
    (v.orientation !== "landscape" && media.isPortrait);
  const pendingMedia = pendingVideo
    ? detectMediaLink(pendingVideo.videoUrl)
    : null;
  const pendingIsPortrait = Boolean(
    pendingVideo &&
      (pendingVideo.orientation === "portrait" ||
        (pendingVideo.orientation !== "landscape" && pendingMedia?.isPortrait)),
  );
  const isMobileViewport = window.innerWidth <= 760;
  const miniBaseWidth = Math.min(
    isMobileViewport ? (isPortrait ? 190 : 260) : isPortrait ? 280 : 380,
    window.innerWidth - 24,
  );
  const miniBaseVideoHeight = isPortrait
    ? isMobileViewport
      ? Math.min(window.innerHeight * 0.32, 210)
      : Math.min(window.innerHeight * 0.42, 320)
    : (miniBaseWidth * 9) / 16;
  const minimizePreview = () => {
    if (videoRouteId && !location.state?.backgroundLocation) {
      const backgroundLocation = location.state?.from || "/videos";
      navigate(
        `${location.pathname}${location.search}${location.hash}`,
        {
          replace: true,
          state: { ...location.state, backgroundLocation },
        },
      );
    }

    const playerRect = playerRef.current?.getBoundingClientRect();
    const previewElement = miniPlayerRef.current;
    const startRect = previewElement?.getBoundingClientRect();
    let contentHeight = miniBaseVideoHeight;
    if (playerRect?.width && playerRect?.height) {
      if (isPortrait) {
        // Some social embeds report a landscape-sized frame even for a Reel.
        // Give the existing iframe a portrait viewport in the mini player.
        const height = Math.min(
          miniBaseVideoHeight,
          ((miniBaseWidth - 14) * 16) / 9,
        );
        const width = (height * 9) / 16;
        contentHeight = height;
        setMiniSourceSize({ width, height, fitScale: 1, displayHeight: height });
      } else {
        const fitScale = Math.max(
          0.05,
          Math.min(
            (miniBaseWidth - 14) / playerRect.width,
            miniBaseVideoHeight / playerRect.height,
          ),
        );
        contentHeight = playerRect.height * fitScale;
        setMiniSourceSize({
          width: playerRect.width,
          height: playerRect.height,
          fitScale,
          displayHeight: contentHeight,
        });
      }
    }
    const miniWidth = miniBaseWidth * miniScale;
    const miniHeight = contentHeight * miniScale + 56;
    const edge = isMobileViewport ? 12 : 20;
    setMiniPosition({
      left: Math.max(8, window.innerWidth - miniWidth - edge),
      top: Math.max(8, window.innerHeight - miniHeight - edge),
    });
    setIsMinimized(true);

    if (previewElement && startRect && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (!previewElement.isConnected) return;
          const endRect = previewElement.getBoundingClientRect();
          if (!endRect.width || !endRect.height) return;
          previewElement.animate(
            [
              {
                transform: `translate(${startRect.left - endRect.left}px, ${startRect.top - endRect.top}px) scale(${startRect.width / endRect.width}, ${startRect.height / endRect.height})`,
                transformOrigin: "top left",
              },
              { transform: "translate(0, 0) scale(1, 1)", transformOrigin: "top left" },
            ],
            {
              duration: 360,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            },
          );
        });
      });
    }
  };
  const startDragging = (event) => {
    if (event.target.closest("button")) return;
    const rect = miniPlayerRef.current?.getBoundingClientRect();
    if (!rect) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragState.current = {
      pointerId: event.pointerId,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
      width: rect.width,
      height: rect.height,
    };
  };
  const dragMiniPlayer = (event) => {
    const drag = dragState.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const left = Math.max(
      8,
      Math.min(window.innerWidth - drag.width - 8, event.clientX - drag.offsetX),
    );
    const top = Math.max(
      8,
      Math.min(window.innerHeight - drag.height - 8, event.clientY - drag.offsetY),
    );
    // Move the existing shell directly during a drag. React updates only once
    // on release, so the embedded player isn't reconciled on every pointer move.
    if (miniPlayerRef.current) {
      miniPlayerRef.current.style.left = `${left}px`;
      miniPlayerRef.current.style.top = `${top}px`;
    }
  };
  const stopDragging = (event) => {
    if (dragState.current?.pointerId !== event.pointerId) return;
    const rect = miniPlayerRef.current?.getBoundingClientRect();
    if (rect) setMiniPosition({ left: rect.left, top: rect.top });
    dragState.current = null;
  };
  const startResizing = (event) => {
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    resizeState.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startScale: miniScale,
      nextScale: miniScale,
    };
  };
  const resizeMiniPlayer = (event) => {
    const resize = resizeState.current;
    if (!resize || resize.pointerId !== event.pointerId) return;
    const movement =
      (event.clientX - resize.startX + event.clientY - resize.startY) / 2;
    const scaleStep = isPortrait ? 520 : 720;
    resize.nextScale = Math.max(
      0.72,
      Math.min(1.65, resize.startScale + movement / scaleStep),
    );
    // Scale the floating window as a single visual layer. The iframe keeps its
    // original layout size and playback session throughout the resize gesture.
    if (miniPlayerRef.current) {
      miniPlayerRef.current.style.setProperty(
        "--mini-width",
        `${miniBaseWidth * resize.nextScale}px`,
      );
      miniPlayerRef.current.style.setProperty(
        "--mini-video-height",
        `${(miniSourceSize?.displayHeight ?? miniBaseVideoHeight) * resize.nextScale}px`,
      );
    }
    if (playerRef.current && miniSourceSize) {
      const displayWidth = miniSourceSize.width * miniSourceSize.fitScale;
      playerRef.current.style.left = `${
        (miniBaseWidth - displayWidth) * resize.nextScale / 2
      }px`;
      playerRef.current.style.transform = `scale(${miniSourceSize.fitScale * resize.nextScale})`;
    }
  };
  const stopResizing = (event) => {
    if (resizeState.current?.pointerId !== event.pointerId) return;
    const nextScale = resizeState.current.nextScale;
    const rect = miniPlayerRef.current?.getBoundingClientRect();
    if (rect) {
      setMiniPosition({
        left: Math.max(8, Math.min(rect.left, window.innerWidth - rect.width - 8)),
        top: Math.max(8, Math.min(rect.top, window.innerHeight - rect.height - 8)),
      });
    }
    setMiniScale(nextScale);
    resizeState.current = null;
  };
  const resizeWithKeyboard = (event) => {
    if (!["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"].includes(event.key)) return;
    event.preventDefault();
    const direction = ["ArrowUp", "ArrowRight"].includes(event.key) ? 1 : -1;
    setMiniScale((scale) => Math.max(0.72, Math.min(1.65, scale + direction * 0.12)));
  };
  const closePendingPreview = () => {
    setPendingVideoId(null);
    setPendingVideo(null);
    setPendingVideoLoading(false);
    setPendingVideoError("");
    setPendingDescriptionExpanded(false);
  };
  const startPendingVideoInMiniPlayer = () => {
    if (!pendingVideo) return;
    const pendingMedia = detectMediaLink(pendingVideo.videoUrl);
    const pendingIsPortrait =
      pendingVideo.orientation === "portrait" ||
      (pendingVideo.orientation !== "landscape" && pendingMedia.isPortrait);
    const mobile = window.innerWidth <= 760;
    const baseWidth = Math.min(
      mobile ? (pendingIsPortrait ? 190 : 260) : pendingIsPortrait ? 280 : 380,
      window.innerWidth - 24,
    );
    const maxHeight = pendingIsPortrait
      ? mobile
        ? Math.min(window.innerHeight * 0.32, 210)
        : Math.min(window.innerHeight * 0.42, 320)
      : ((baseWidth - 14) * 9) / 16;
    const frameHeight = pendingIsPortrait
      ? Math.min(maxHeight, ((baseWidth - 14) * 16) / 9)
      : maxHeight;
    const frameWidth = pendingIsPortrait
      ? (frameHeight * 9) / 16
      : baseWidth - 14;

    setMiniSourceSize({
      width: frameWidth,
      height: frameHeight,
      fitScale: 1,
      displayHeight: frameHeight,
    });
    setMiniScale(1);
    setMiniPosition({
      left: Math.max(8, window.innerWidth - baseWidth - (mobile ? 12 : 20)),
      top: Math.max(8, window.innerHeight - frameHeight - 56 - (mobile ? 12 : 20)),
    });
    setAutoplayVideoId(pendingVideo._id);
    setV(pendingVideo);
    setIsMinimized(true);
    closePendingPreview();
  };
  const restorePreview = () => {
    restoreAnimationStartRect.current = miniPlayerRef.current?.getBoundingClientRect();
    if (videoRouteId !== v._id) {
      restoreRequested.current = true;
      const currentPageLocation = location.state?.backgroundLocation ||
        (location.pathname.startsWith("/video/") ? "/videos" : location);
      navigate(`/video/${v._id}`, {
        state: { backgroundLocation: currentPageLocation },
      });
      return;
    }
    setIsMinimized(false);
    setMiniPosition(null);
    setMiniSourceSize(null);
  };
  return (
    <>
    <div
      className={`fixed inset-0 z-[1000] ${isMinimized ? "pointer-events-none block overflow-visible bg-transparent p-0" : "grid place-items-center overflow-auto overscroll-contain bg-[#0c140ec7] p-6 max-[760px]:overflow-hidden max-[760px]:p-0"} ${pendingVideoId || pendingVideo || pendingVideoLoading ? "z-[1002]" : ""}`}
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closePreview();
      }}
    >
      <section
        ref={miniPlayerRef}
        className={`relative overflow-hidden ${isMinimized ? "fixed z-[1001] flex h-auto w-[min(var(--mini-width,380px),calc(100vw-24px))] max-h-[calc(100dvh-16px)] flex-col rounded-xl border border-white/25 bg-[#10241a] shadow-[0_12px_36px_rgba(0,0,0,0.3)] pointer-events-auto max-[760px]:w-[min(var(--mini-width,260px),calc(100vw-24px))]" : "mx-auto grid min-h-0 h-[min(92dvh,1000px)] max-h-[calc(100dvh-48px)] w-full max-w-[1480px] grid-cols-[minmax(0,1.5fr)_minmax(300px,0.8fr)] rounded-2xl border border-[#e8eee9] bg-white shadow-[0_18px_50px_rgba(24,65,35,0.1)] max-[900px]:h-[min(86dvh,900px)] max-[900px]:max-h-[calc(100dvh-48px)] max-[900px]:grid-cols-1 max-[900px]:grid-rows-[minmax(0,1.15fr)_minmax(0,0.85fr)] max-[760px]:h-dvh max-[760px]:max-h-dvh max-[760px]:w-screen max-[760px]:grid-rows-[minmax(0,1fr)_minmax(180px,34dvh)] max-[760px]:rounded-none max-[760px]:border-0"} ${isMinimized && isPortrait ? "max-[760px]:w-[min(var(--mini-width,190px),calc(100vw-24px))]" : ""}`}
        style={
          isMinimized
            ? {
                ...miniPosition,
                "--mini-width": `${miniBaseWidth * miniScale}px`,
                "--mini-video-height": `${(miniSourceSize?.displayHeight ?? miniBaseVideoHeight) * miniScale}px`,
              }
            : undefined
        }
        role="dialog"
        aria-modal={isMinimized ? undefined : "true"}
        aria-labelledby={isMinimized ? undefined : "video-title"}
        aria-label={isMinimized ? `${v.title} mini player` : undefined}
      >
        {isMinimized ? (
          <div
            className="flex min-h-[42px] select-none touch-none items-center justify-between gap-3 px-[13px] py-[5px] text-white active:cursor-grabbing"
            onPointerDown={startDragging}
            onPointerMove={dragMiniPlayer}
            onPointerUp={stopDragging}
            onPointerCancel={stopDragging}
            aria-label="Drag mini player"
          >
            <span className="min-w-0 overflow-hidden text-ellipsis whitespace-nowrap text-xs" title={v.title}>{v.title}</span>
            <div className="flex shrink-0 gap-[5px]">
              <button className="grid size-[30px] place-items-center rounded-full border border-white/20 bg-white/10 text-[17px] text-white" type="button" aria-label="Restore video preview" onClick={restorePreview}>
                ⤢
              </button>
              <button className="grid size-[30px] place-items-center rounded-full border border-white/20 bg-white/10 text-[17px] text-white" type="button" aria-label="Close video preview" onClick={closePreview}>
                ×
              </button>
            </div>
          </div>
        ) : (
          <button
            className="absolute top-[max(12px,env(safe-area-inset-top))] right-[60px] z-[3] grid size-[38px] place-items-center rounded-full border border-[#e2ece3] bg-[#f0f6f0] text-[23px] leading-none text-[#152b1c]"
            type="button"
            aria-label="Minimize video preview"
            onClick={minimizePreview}
          >
            <span aria-hidden="true">−</span>
          </button>
        )}
        <button
          className={`absolute top-[max(12px,env(safe-area-inset-top))] right-[14px] z-[3] grid size-[38px] place-items-center rounded-full border border-[#e2ece3] bg-[#f0f6f0] text-[25px] leading-none text-[#152b1c] ${isMinimized ? "hidden" : ""}`}
          type="button"
          aria-label="Close video preview"
          onClick={closePreview}
        >
          <span aria-hidden="true">×</span>
        </button>
        <div className={`${isMinimized ? "relative block h-[calc(var(--mini-video-height,200px)_+_7px)] w-full flex-none overflow-hidden p-0" : "grid min-h-0 min-w-0 place-items-center overflow-hidden bg-[#10241a] p-[clamp(16px,2.5vw,30px)] max-[900px]:h-full max-[900px]:p-[14px] max-[760px]:px-3 max-[760px]:py-4"}`}>
          <div
            ref={playerRef}
            className={`max-w-none overflow-hidden ${isMinimized ? "rounded-[7px]" : "rounded-[14px]"} ${isPortrait ? "h-[min(100%,780px)] w-auto max-w-full aspect-[9/16]" : "w-full aspect-video"} ${isMinimized ? "absolute m-0 aspect-auto" : ""}`}
            style={
              isMinimized && miniSourceSize
                ? {
                    position: "absolute",
                    top: 0,
                    left: `${(miniBaseWidth - miniSourceSize.width * miniSourceSize.fitScale) * miniScale / 2}px`,
                    width: `${miniSourceSize.width}px`,
                    height: `${miniSourceSize.height}px`,
                    maxWidth: "none",
                    transform: `scale(${miniSourceSize.fitScale * miniScale})`,
                    transformOrigin: "top left",
                  }
                : undefined
            }
          >
            <VideoPlayer
              source={v.videoUrl}
              title={v.title}
              poster={v.thumbnailUrl}
              autoplay={autoplayVideoId === v._id}
            />
          </div>
        </div>
        {isMinimized && (
          <button
            className="absolute right-[7px] bottom-[7px] z-[4] grid size-[26px] place-items-center rounded-md border border-white/45 bg-[#08150ec7] text-white touch-none cursor-nwse-resize"
            type="button"
            aria-label="Resize mini-player; use arrow keys to change size"
            title="Drag to resize"
            onPointerDown={startResizing}
            onPointerMove={resizeMiniPlayer}
            onPointerUp={stopResizing}
            onPointerCancel={stopResizing}
            onKeyDown={resizeWithKeyboard}
          >
            <span aria-hidden="true">◢</span>
          </button>
        )}
        <section className={`video-details min-h-0 min-w-0 h-full overflow-y-auto overscroll-contain border-l border-[#e8eee9] p-[clamp(24px,3vw,42px)] max-[900px]:mx-auto max-[900px]:h-full max-[900px]:w-full max-[900px]:max-w-[900px] max-[900px]:border-l-0 max-[900px]:border-t max-[900px]:p-6 max-[760px]:max-w-none max-[760px]:px-5 max-[760px]:pt-6 max-[760px]:pb-[max(24px,env(safe-area-inset-bottom))] ${isMinimized ? "hidden" : ""}`} aria-labelledby="video-title">
        <div className="mb-6 flex items-center gap-3 border-b border-[#e8eee9] pb-[17px]">
          <img className="size-[46px] shrink-0 rounded-full border border-[#e2ece3] bg-[#f5faf5] object-contain p-1" src={spdmcLogo} alt="SPDMC" />
          <div>
            <strong className="text-[13px] text-[#21352a]">Samuel P. Dizon Medical Clinic</strong>
            <span className="text-[11px] leading-relaxed text-[#6e7a72]">
              Posted by {v.createdBy?.name || "SPDMC Clinic Team"}
              {v.createdAt &&
                ` · ${new Intl.DateTimeFormat("en-PH", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                }).format(new Date(v.createdAt))}`}
            </span>
          </div>
        </div>
        <small className="mb-2.5 inline-block text-xs font-bold uppercase tracking-[0.05em] text-spdmc-green">{v.category}</small>
        <h1 className="mb-4 mt-0 font-serif text-[clamp(28px,3.4vw,40px)] font-medium leading-[1.15] text-spdmc-dark" id="video-title">{v.title}</h1>
        <div className="mb-[18px] flex flex-wrap gap-2">
          <span className="rounded-full border border-[#e2ece3] bg-[#f7faf7] px-2.5 py-1.5 text-[11px] text-[#627066]">{(v.views || 0).toLocaleString()} views</span>
          {v.duration && <span className="rounded-full border border-[#e2ece3] bg-[#f7faf7] px-2.5 py-1.5 text-[11px] text-[#627066]">{v.duration}</span>}
        </div>
        <p className="whitespace-pre-line leading-[1.75] text-[#6e7a72]">{v.description}</p>
        {media.provider === "facebook" && (
          <aside className="my-3 flex max-w-[900px] flex-col justify-between gap-4 rounded-xl border border-[#e8eee9] bg-[#f7faf7] p-4 text-[13px] text-[#6e7a72] sm:flex-row sm:items-center">
            <p className="m-0 leading-snug">
              If Facebook says this video is unavailable, open the original
              post. It may need to be public or use its direct video-post URL
              instead of a share link.
            </p>
            <a className="shrink-0 font-bold text-spdmc-green" href={v.videoUrl} target="_blank" rel="noreferrer">
              Open on Facebook
            </a>
          </aside>
        )}
        </section>
      </section>
    </div>
    {(pendingVideoId || pendingVideo || pendingVideoLoading || pendingVideoError) && (
      <div
        className="fixed inset-0 z-[1001] grid place-items-center bg-[#0c140eb8] p-6 max-[760px]:p-0"
        role="presentation"
        onMouseDown={(event) =>
          event.target === event.currentTarget && closePendingPreview()
        }
      >
        <section
          className="relative grid h-[min(86dvh,820px)] max-h-[min(86dvh,820px)] min-h-[420px] w-[min(980px,calc(100vw-48px))] grid-cols-[minmax(0,1.1fr)_minmax(300px,0.9fr)] overflow-hidden rounded-2xl border border-[#e8eee9] bg-white shadow-[0_24px_70px_rgba(0,0,0,0.25)] max-[760px]:h-dvh max-[760px]:max-h-dvh max-[760px]:min-h-0 max-[760px]:w-screen max-[760px]:grid-cols-1 max-[760px]:grid-rows-[minmax(0,1fr)_auto] max-[760px]:rounded-none"
          role="dialog"
          aria-modal="true"
          aria-labelledby="switch-video-title"
        >
          <button
            className="absolute top-[max(12px,env(safe-area-inset-top))] right-[14px] z-[3] grid size-[38px] place-items-center rounded-full border border-[#e2ece3] bg-[#f0f6f0] text-[25px] leading-none text-[#152b1c]"
            type="button"
            aria-label="Close video preview"
            onClick={closePendingPreview}
          >
            <span aria-hidden="true">×</span>
          </button>
          {pendingVideoLoading ? (
            <div className="col-span-full grid place-content-center justify-items-center gap-3.5 p-10 text-center text-spdmc-dark">
              <div className="relative mb-[5px] grid size-[86px] place-items-center" aria-hidden="true">
                <span className="absolute inset-0 animate-spin rounded-full border-[3px] border-[#dcebe0] border-t-spdmc-green border-r-spdmc-dark" />
                <img className="size-[52px] animate-pulse object-contain" src={spdmcLogo} alt="" />
              </div>
              <strong className="text-[15px] font-semibold">Preparing your video</strong>
            </div>
          ) : pendingVideoError ? (
            <div className="col-span-full grid place-content-center justify-items-center gap-3.5 p-10 text-center text-spdmc-dark">
              <strong className="text-[15px] font-semibold">Video preview unavailable</strong>
              <p className="m-0 max-w-[360px] leading-relaxed text-[#6e7a72]">{pendingVideoError}</p>
            </div>
          ) : pendingVideo ? (
            <>
              <div className="relative grid min-h-0 min-w-0 place-items-center overflow-hidden bg-[#10241a]">
                <div className={`max-w-none self-center overflow-hidden rounded-[14px] ${pendingIsPortrait ? "h-[min(100%,780px)] w-auto max-w-full aspect-[9/16]" : "w-full aspect-video"}`}>
                  <VideoPlayer
                    source={pendingVideo.videoUrl}
                    title={`${pendingVideo.title} preview`}
                    poster={pendingVideo.thumbnailUrl}
                  />
                </div>
                <button
                  className="absolute inset-0 z-[2] grid size-full place-items-center border-0 bg-transparent [&_span]:grid [&_span]:size-[88px] [&_span]:place-items-center [&_span]:rounded-full [&_span]:border-[3px] [&_span]:border-white [&_span]:bg-[#16852b] [&_span]:text-[26px] [&_span]:text-white [&_span]:shadow-[0_0_0_9px_rgba(16,36,26,0.82)] [&_span]:transition hover:[&_span]:scale-105 hover:[&_span]:bg-[#116d24]"
                  type="button"
                  onClick={startPendingVideoInMiniPlayer}
                  aria-label={`Play ${pendingVideo.title} in the mini player`}
                >
                  <span className="video-switch-play" aria-hidden="true">▶</span>
                </button>
              </div>
              <div className="min-h-0 min-w-0 overflow-y-auto p-[clamp(28px,4vw,48px)] max-[760px]:p-5">
                <small className="mb-2.5 inline-block text-xs font-bold uppercase tracking-[0.05em] text-spdmc-green">{pendingVideo.category}</small>
                <h2 className="mb-3.5 mt-0 font-serif text-[clamp(26px,3vw,38px)] font-medium leading-[1.15] text-spdmc-dark" id="switch-video-title">{pendingVideo.title}</h2>
                {pendingVideo.description && (
                  <>
                    <p
                      className={`whitespace-pre-line leading-[1.75] text-[#6e7a72] ${pendingDescriptionExpanded ? "" : "line-clamp-3 overflow-hidden"}`}
                    >
                      {pendingVideo.description}
                    </p>
                    {pendingVideo.description.length > 180 && (
                      <button
                        className="inline-block border-0 bg-transparent p-0 text-sm font-semibold text-spdmc-dark underline underline-offset-2"
                        type="button"
                        aria-expanded={pendingDescriptionExpanded}
                        onClick={() =>
                          setPendingDescriptionExpanded((expanded) => !expanded)
                        }
                      >
                        {pendingDescriptionExpanded ? "See less" : "See more"}
                      </button>
                    )}
                  </>
                )}
                <p className="my-5 rounded-[10px] border border-[#e8eee9] bg-[#f5faf5] px-[15px] py-[13px] text-[13px] leading-[1.55] text-[#4d5f52]">
                  Your current video will keep playing until you choose Play.
                </p>
              </div>
            </>
          ) : null}
        </section>
      </div>
    )}
    </>
  );
}
