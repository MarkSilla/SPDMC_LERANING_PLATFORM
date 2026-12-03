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
    const rect = miniPlayerRef.current.getBoundingClientRect();
    setMiniPosition((position) => ({
      left: Math.max(8, Math.min(position.left, window.innerWidth - rect.width - 8)),
      top: Math.max(8, Math.min(position.top, window.innerHeight - rect.height - 8)),
    }));
  }, [isMinimized, miniScale]);
  if (!videoRouteId && !isMinimized) return null;
  if (loading)
    return (
      <div className="video-preview-overlay">
        <section
          className="video-preview-state video-loading-state"
          role="dialog"
          aria-modal="true"
          aria-live="polite"
        >
          <div className="video-loading-mark" aria-hidden="true">
            <span />
            <img src={spdmcLogo} alt="" />
          </div>
          <strong>Preparing your video</strong>
          <p>Please wait while the clinic video loads.</p>
        </section>
      </div>
    );
  if (!v)
    return (
      <div className="video-preview-overlay">
        <section className="video-preview-state" role="dialog" aria-modal="true">
          <button className="video-preview-close" type="button" aria-label="Close video preview" onClick={closePreview}>
            ×
          </button>
          <p>{loadError || "Video not found."}</p>
          <button
            className="video-preview-retry"
            type="button"
            onClick={() => {
              setLoading(true);
              setRetryCount((count) => count + 1);
            }}
          >
            Try again
          </button>
          <Link to="/videos" onClick={clearPreview}>Return to library</Link>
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
      className={`video-preview-overlay${isMinimized ? " is-minimized" : ""}${pendingVideoId || pendingVideo || pendingVideoLoading ? " is-switching" : ""}`}
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closePreview();
      }}
    >
      <section
        ref={miniPlayerRef}
        className={`video-detail${isMinimized ? " is-minimized" : ""}${isPortrait ? " is-portrait" : ""}`}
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
            className="video-mini-header"
            onPointerDown={startDragging}
            onPointerMove={dragMiniPlayer}
            onPointerUp={stopDragging}
            onPointerCancel={stopDragging}
            aria-label="Drag mini player"
          >
            <span title={v.title}>{v.title}</span>
            <div>
              <button type="button" aria-label="Restore video preview" onClick={restorePreview}>
                ⤢
              </button>
              <button type="button" aria-label="Close video preview" onClick={closePreview}>
                ×
              </button>
            </div>
          </div>
        ) : (
          <button
            className="video-preview-minimize"
            type="button"
            aria-label="Minimize video preview"
            onClick={minimizePreview}
          >
            <span aria-hidden="true">−</span>
          </button>
        )}
        <button
          className="video-preview-close"
          type="button"
          aria-label="Close video preview"
          onClick={closePreview}
        >
          <span aria-hidden="true">×</span>
        </button>
        <div className="video-preview-media">
          <div
            ref={playerRef}
            className={`player${isPortrait ? " player--portrait" : ""}`}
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
            className="video-mini-resize"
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
        <section className="video-details" aria-labelledby="video-title">
        <div className="video-post-author">
          <img src={spdmcLogo} alt="SPDMC" />
          <div>
            <strong>Samuel P. Dizon Medical Clinic</strong>
            <span>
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
        <small className="video-category">{v.category}</small>
        <h1 id="video-title">{v.title}</h1>
        <div className="video-post-stats">
          <span>{(v.views || 0).toLocaleString()} views</span>
          {v.duration && <span>{v.duration}</span>}
        </div>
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
      </section>
    </div>
    {(pendingVideoId || pendingVideo || pendingVideoLoading || pendingVideoError) && (
      <div
        className="video-switch-overlay"
        role="presentation"
        onMouseDown={(event) =>
          event.target === event.currentTarget && closePendingPreview()
        }
      >
        <section
          className="video-switch-panel"
          role="dialog"
          aria-modal="true"
          aria-labelledby="switch-video-title"
        >
          <button
            className="video-preview-close"
            type="button"
            aria-label="Close video preview"
            onClick={closePendingPreview}
          >
            <span aria-hidden="true">×</span>
          </button>
          {pendingVideoLoading ? (
            <div className="video-switch-loading">
              <div className="video-loading-mark" aria-hidden="true">
                <span />
                <img src={spdmcLogo} alt="" />
              </div>
              <strong>Preparing your video</strong>
            </div>
          ) : pendingVideoError ? (
            <div className="video-switch-loading">
              <strong>Video preview unavailable</strong>
              <p>{pendingVideoError}</p>
            </div>
          ) : pendingVideo ? (
            <>
              <div className={`video-switch-poster${pendingIsPortrait ? " is-portrait" : ""}`}>
                <div className={`player${pendingIsPortrait ? " player--portrait" : ""}`}>
                  <VideoPlayer
                    source={pendingVideo.videoUrl}
                    title={`${pendingVideo.title} preview`}
                    poster={pendingVideo.thumbnailUrl}
                  />
                </div>
                <button
                  className="video-switch-play-overlay"
                  type="button"
                  onClick={startPendingVideoInMiniPlayer}
                  aria-label={`Play ${pendingVideo.title} in the mini player`}
                >
                  <span className="video-switch-play" aria-hidden="true">▶</span>
                </button>
              </div>
              <div className="video-switch-copy">
                <small className="video-category">{pendingVideo.category}</small>
                <h2 id="switch-video-title">{pendingVideo.title}</h2>
                {pendingVideo.description && (
                  <>
                    <p
                      className={`video-description ${pendingDescriptionExpanded ? "expanded" : "collapsed"}`}
                    >
                      {pendingVideo.description}
                    </p>
                    {pendingVideo.description.length > 180 && (
                      <button
                        className="awareness-see-more video-switch-see-more"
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
                <p className="video-switch-note">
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
