import { useState } from "react";
import { Link } from "react-router-dom";
import { patientStoryVideos } from "../../data/patientStories";

function StoryThumbnail({ story }) {
  const [frameReady, setFrameReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const orientationClass =
    story.orientation === "vertical" ? "h-20 w-[45px]" : "h-[45px] w-20";

  return (
    <span
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#EAF3EC] text-[#1F5E37] ${orientationClass}`}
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
          <svg className="size-5 fill-current" viewBox="0 0 24 24">
            <path d="M8 5.5v13l10-6.5-10-6.5Z" />
          </svg>
        </span>
      )}
    </span>
  );
}

export default function PatientStoriesPreviewSection() {
  return (
    <section className="patient-stories-home-section w-full bg-[#f7fbf6] px-3 py-8 sm:px-5">
      <div className="mx-auto grid w-full grid-cols-1 gap-5 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,2.15fr)] lg:items-center lg:gap-8">
        <div className="flex min-w-0 flex-col items-start gap-3">
          <div>
            <small className="text-[11px] font-bold uppercase tracking-[0.13em] text-spdmc-dark">
              Patient stories
            </small>
            <h2 className="mb-0 mt-1.5 font-serif text-[clamp(25px,3vw,32px)] font-medium text-[#20372a]">
              Hear from our patients
            </h2>
          </div>
          <Link
            className="inline-flex min-h-11 items-center text-sm font-semibold text-[#287539] transition-colors hover:text-[#1f5e37]"
            to="/clinic-highlights"
          >
            View all stories <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-start-2 lg:row-start-1">
          {patientStoryVideos.map((story) => (
            <Link
              key={story._id}
              className="flex min-h-[112px] items-center gap-4 rounded-xl border border-[#e2ebe3] bg-white p-4 transition duration-150 hover:bg-[#EAF3EC] hover:shadow-[0_8px_20px_rgba(24,65,35,0.08)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spdmc-green motion-reduce:transition-none"
              to={`/clinic-highlights#story=${story._id}`}
              aria-label={`Watch patient story ${story.storyNumber}: ${story.displayName}`}
            >
              <StoryThumbnail story={story} />
              <span className="min-w-0">
                <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#16803a]">
                  Patient story {story.storyNumber}
                </span>
                <span className="mt-1 block truncate font-serif text-lg font-medium text-[#203b2b]">
                  {story.displayName}
                </span>
                <span className="mt-1 block text-xs text-[#637269]">
                  Watch story <span aria-hidden="true">→</span>
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
