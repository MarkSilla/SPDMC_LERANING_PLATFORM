import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { detectMediaLink } from "../../utils/mediaLink";

const removeEmoji = (value = "") =>
  value
    .replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, "")
    .replace(/\s{2,}/g, " ")
    .trim();

export default function VideoCard({ video, layout = "default" }) {
  const [posterFailed, setPosterFailed] = useState(false);
  const location = useLocation();
  const returnTo = `${location.pathname}${location.search}`;
  const title = removeEmoji(video.title) || "SPDMC video";
  const media = detectMediaLink(video.videoUrl);
  const hasEmbedPreview = ["facebook", "youtube"].includes(media.provider);
  const isLandscape = video.orientation === "landscape";
  const hasPoster = Boolean(video.thumbnailUrl) && !posterFailed;
  const isOverlayLayout = layout === "overlay";

  return (
    <Link
      className={`group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl shadow-[0_8px_24px_rgba(31,27,22,0.1)] outline-none transition-[box-shadow] hover:shadow-[0_12px_28px_rgba(31,27,22,0.16)] focus-visible:ring-2 focus-visible:ring-[#b8d99e] focus-visible:ring-offset-2 ${isOverlayLayout ? "bg-[#163c23] text-white" : "border border-[#e5ece6] bg-white text-[#20372a]"}`}
      to={`/video/${video._id}`}
      state={{ backgroundLocation: location, from: returnTo }}
      aria-label={`Open video: ${title}`}
    >
      <span className={`relative block w-full shrink-0 overflow-hidden bg-[#dce9da] ${isOverlayLayout ? "aspect-[4/5]" : "aspect-[9/16] lg:aspect-[4/5]"}`}>
        {hasPoster ? (
          <img
            className={`absolute object-cover ${isLandscape ? "left-1/2 top-1/2 aspect-video w-full -translate-x-1/2 -translate-y-1/2" : "inset-0 size-full"}`}
            src={video.thumbnailUrl}
            alt=""
            loading="lazy"
            onError={() => setPosterFailed(true)}
          />
        ) : hasEmbedPreview ? (
          <span
            className={`absolute left-1/2 top-1/2 w-full -translate-x-1/2 -translate-y-1/2 ${isLandscape ? "aspect-video" : isOverlayLayout ? "aspect-[4/5]" : "aspect-[9/16]"}`}
          >
            <iframe
              className="pointer-events-none absolute inset-0 size-full border-0"
              src={media.embedUrl}
              title={`${title} preview`}
              loading="lazy"
              scrolling="no"
              allow="encrypted-media; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </span>
        ) : (
          <span className="absolute inset-0 grid place-items-center bg-[#dce9da] text-[#91aa8c]" aria-hidden="true">
            <svg
              className="size-24"
              viewBox="0 0 64 64"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M32 54V33" />
              <path d="M32 39C18 39 11 31 11 17c14 0 21 8 21 22Z" />
              <path d="M32 47c0-14 8-21 22-21 0 14-8 21-22 21Z" />
            </svg>
          </span>
        )}

        {video.duration && (
          <span className="absolute right-3 top-3 z-10 rounded-md bg-black/65 px-2 py-1 text-xs tabular-nums text-white">
            {video.duration}
          </span>
        )}

        <span className="absolute left-1/2 top-1/2 z-10 grid size-[84px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#d8edc8] text-[#163c23] shadow-sm">
          <svg
            className="ml-0.5 size-5"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M8 5.8c0-.8.9-1.3 1.6-.9l10.1 6.2c.7.4.7 1.4 0 1.8L9.6 19.1c-.7.4-1.6-.1-1.6-.9V5.8Z" />
          </svg>
        </span>

        {isOverlayLayout && (
          <>
            <span className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-2/3 bg-gradient-to-t from-[#102719]/95 via-[#102719]/45 to-transparent" aria-hidden="true" />
            <span className="absolute inset-x-0 bottom-0 z-20 flex flex-col gap-1.5 p-4 pt-12 text-white">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-white/80">
                {video.category || "Uncategorized"}
              </span>
              <strong className="line-clamp-2 text-base font-semibold leading-5 sm:text-lg sm:leading-6">
                {title}
              </strong>
              <span className="text-xs tabular-nums text-white/75">
                {(video.views || 0).toLocaleString()} views
              </span>
            </span>
          </>
        )}
      </span>

      {!isOverlayLayout && (
        <span className="flex flex-1 flex-col bg-white px-4 py-4">
          <strong className="line-clamp-2 text-base font-semibold leading-6 text-[#20372a] sm:text-lg">
            {title}
          </strong>
          <span className="mt-3 inline-flex w-fit max-w-full whitespace-normal rounded-full bg-[#eef5eb] px-3 py-1.5 text-xs font-semibold leading-5 text-[#234d2d]">
            {video.category || "Uncategorized"}
          </span>
          <span className="mt-2 block text-xs tabular-nums text-[#718076]">
            {(video.views || 0).toLocaleString()} views
          </span>
        </span>
      )}
    </Link>
  );
}
