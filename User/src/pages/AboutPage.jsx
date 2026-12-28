import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import ContactCallout from "../components/layout/ContactCallout";
import { clinic, clinicHours } from "../data/clinic";
import { services } from "../data/services";
import anotherHero from "../assets/Another_port_doc.jpg";
import clinicLocation from "../assets/Clinic_Loc.jpg";
import clinicSign from "../assets/Green SPDMC Medical Clinic Sign.png";
import clinicWaitingArea from "../assets/Minimal SPDMC Clinic Waiting Area.png";
import clinicReception from "../assets/Modern Office Reception with Green Tree Logo.png";
import clinicHallway from "../assets/Matching Burgundy Damask Hallway Curtains.png";
import acupunctureRoom from "../assets/Neat Acupuncture Treatment Room.png";
import massageRoom from "../assets/Tidy Massage Room with Organized Supplies.png";
import steamBath from "../assets/Clean Minimal Steam Bath Interior.png";
import mainBuilding from "../assets/Main_Building.jpg";
import doctorWithPatient from "../assets/DocWithPatient.jpg";
import shortLogo from "../assets/Short_Logo.png";
import hydrotherapyImage from "../assets/service-hydrotherapy.jpg";
import scrubsImage from "../assets/service-scrubs.jpg";
import electrotherapyImage from "../assets/service-electrotherapy.jpg";
import hbotImage from "../assets/HBOT.jpg";

const facebookUrl = "https://www.facebook.com/profile.php?id=61596750200917";

const approaches = [
  {
    title: "Listening first",
    description:
      "Start with the person and the questions they bring to the conversation.",
    icon: "ear",
  },
  {
    title: "Whole-person care",
    description:
      "Make room for each person's needs, context, and care priorities.",
    icon: "heart",
  },
  {
    title: "Learn at your own pace",
    description:
      "Explore practical health education and bring questions to a care visit.",
    icon: "book",
  },
];

const storyMilestones = [
  {
    year: "1984 / 1988",
    title: "BS Biology and Doctor of Medicine",
    description: "Manila Central University",
  },
  {
    year: "1992",
    title: "Began training",
    description: "Martial arts and acupuncture",
  },
  {
    year: "1995",
    title: "City Chief Coordinator in Traditional Medicine",
    description: "Caloocan City Health Department",
  },
  {
    year: "Abroad",
    title: "Wellness and lifestyle disease management",
    description: "Eden Valley Institute, Colorado, USA · 1 year",
  },
  {
    year: "Abroad",
    title: "Alternative cancer modalities",
    description: "H.E.A.L. Center, California, USA · 6 months",
  },
  {
    year: "1998–2019",
    title:
      "Developed the first Integrative Medicine Division at a tertiary medical center",
    description:
      "Our Lady of Lourdes International Medical Center (OLLIMC), Subic. Combined natural techniques with medical procedures for seriously ill patients, and helped set up wellness center concepts in Pampanga, Bataan, Zambales, and Palawan.",
    emphasized: true,
  },
  {
    year: "Present",
    title: "Member, National Certification Committee on Naturopathy",
    description: "PITAHC",
  },
];

const serviceVisuals = {
  "Hydrotherapies & Detoxification": {
    image: hydrotherapyImage,
    imageAlt: "Illustrative photo of a person in a steam sauna",
    description: "Steam bath, foot ion detox, charcoal therapy, Biomat, and more.",
  },
  "Scrubs & Wraps": {
    image: scrubsImage,
    imageAlt: "Illustrative photo of a spa facial treatment",
    description: "Charcoal and salt options from the clinic's scrub and wrap list.",
  },
  Electrotherapies: {
    image: electrotherapyImage,
    imageAlt: "Illustrative photo of an acupuncture treatment",
    description: "Acupuncture, TENS, Acu-TENS, Pyro-Energen, Bio-Zapper, and nasal laser options.",
  },
  "Bio-Oxidative Therapy": {
    image: hbotImage,
    imageAlt: "Illustrative photo of a hyperbaric oxygen chamber",
    description: "The clinic lists Hyperbaric Oxygen Therapy (HBOT) in this category.",
  },
};

const clinicTourStops = [
  {
    name: "Entrance",
    caption: "Start here, at the clinic entrance.",
    image: clinicLocation,
    alt: "SPDMC clinic entrance with signage and service information",
  },
  {
    name: "Our sign",
    caption: "Samuel P. Dizon Medical Clinic, Integrative Medicine & Wellness Center.",
    image: clinicSign,
    alt: "Green wall sign for Samuel P. Dizon Medical Clinic",
  },
  {
    name: "Reception",
    caption: "The reception desk welcomes you.",
    image: clinicReception,
    alt: "Reception counter with the SPDMC tree logo",
  },
  {
    name: "Waiting area",
    caption: "Take a seat while you wait.",
    image: clinicWaitingArea,
    alt: "Patient seating and information display in the SPDMC waiting area",
  },
  {
    name: "Hallway",
    caption: "The way to the treatment rooms.",
    image: clinicHallway,
    alt: "Clinic hallway with burgundy privacy curtains and information board",
  },
  {
    name: "Acupuncture room",
    caption: "A room set aside for acupuncture.",
    image: acupunctureRoom,
    alt: "Acupuncture treatment room with a treatment bed and supplies",
  },
  {
    name: "Massage room",
    caption: "A room set aside for massage.",
    image: massageRoom,
    alt: "Massage treatment room with a massage table and organized supplies",
  },
  {
    name: "Steam bath",
    caption: "The clinic's steam bath area.",
    image: steamBath,
    alt: "Steam bath area with tiled walls and shower fixtures",
  },
  {
    name: "Hyperbaric Oxygen Therapy (HBOT)",
    caption: "The clinic's HBOT area.",
    image: hbotImage,
    alt: "Hyperbaric oxygen chamber at the clinic",
  },
];

function ArrowIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 shrink-0">
      <path
        d="M5 12h14m-7-7 7 7-7 7"
        className="fill-none stroke-current stroke-[1.7] [stroke-linecap:round] [stroke-linejoin:round]"
      />
    </svg>
  );
}

function ApproachIcon({ name }) {
  const paths = {
    ear: (
      <>
        <path d="M7 10a5 5 0 1 1 10 0c0 3-3 3-3 6a2 2 0 1 1-4 0" />
        <path d="M12 11v.01" />
      </>
    ),
    heart: (
      <>
        <path d="M20.8 8.8c0 5.3-8.8 10.2-8.8 10.2S3.2 14.1 3.2 8.8A4.8 4.8 0 0 1 12 6.1a4.8 4.8 0 0 1 8.8 2.7Z" />
        <path d="M7.7 10.5h2l1.1-2 2.2 4 1.1-2h2.2" />
      </>
    ),
    book: (
      <>
        <path d="M12 7v13" />
        <path d="M3 18V5a2 2 0 0 1 2-2h2a5 5 0 0 1 5 5 5 5 0 0 1 5-5h2a2 2 0 0 1 2 2v13h-4a5 5 0 0 0-5 3 5 5 0 0 0-5-3H3Z" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5 fill-none stroke-current stroke-[1.6] [stroke-linecap:round] [stroke-linejoin:round]"
    >
      {paths[name]}
    </svg>
  );
}

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="mb-5 max-w-[760px]">
      <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-[#287539]">
        {eyebrow}
      </p>
      <h2 className="m-0 font-serif text-[clamp(30px,4vw,48px)] font-medium leading-[1.12] tracking-[-0.025em] text-[#193b25]">
        {title}
      </h2>
      {description && (
        <p className="mb-0 mt-4 max-w-[650px] text-base leading-[1.75] text-[#65746a] md:text-[17px]">
          {description}
        </p>
      )}
    </div>
  );
}

function ClinicTour() {
  const stopCount = clinicTourStops.length;
  const [position, setPosition] = useState(stopCount);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [transitionEnabled, setTransitionEnabled] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [dragX, setDragX] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const animationLockedRef = useRef(false);
  const pointerStartRef = useRef(null);
  const thumbnailRowRef = useRef(null);
  const thumbnailRefs = useRef([]);
  const activeIndex = ((position % stopCount) + stopCount) % stopCount;
  const loopedStops = [
    ...clinicTourStops,
    ...clinicTourStops,
    ...clinicTourStops,
  ];

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(query.matches);
    updatePreference();
    query.addEventListener("change", updatePreference);
    return () => query.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    const previousIndex = (activeIndex + stopCount - 1) % stopCount;
    const nextIndex = (activeIndex + 1) % stopCount;
    [clinicTourStops[previousIndex], clinicTourStops[nextIndex]].forEach((stop) => {
      if (!stop.image) return;
      const image = new Image();
      image.src = stop.image;
    });
  }, [activeIndex, stopCount]);

  useEffect(() => {
    const row = thumbnailRowRef.current;
    const thumbnail = thumbnailRefs.current[activeIndex];
    if (!row || !thumbnail) return;

    const rowBounds = row.getBoundingClientRect();
    const thumbnailBounds = thumbnail.getBoundingClientRect();
    const behavior = reducedMotion ? "auto" : "smooth";
    if (thumbnailBounds.left < rowBounds.left) {
      row.scrollBy({ left: thumbnailBounds.left - rowBounds.left, behavior });
    } else if (thumbnailBounds.right > rowBounds.right) {
      row.scrollBy({ left: thumbnailBounds.right - rowBounds.right, behavior });
    }
  }, [activeIndex, reducedMotion]);

  useEffect(() => {
    if (!reducedMotion || !animationLockedRef.current) return;
    const normalizedPosition = stopCount + activeIndex;
    animationLockedRef.current = false;
    setPosition(normalizedPosition);
    setTransitionEnabled(false);
    setIsAnimating(false);
    window.requestAnimationFrame(() => setTransitionEnabled(true));
  }, [activeIndex, reducedMotion, stopCount]);

  const navigateTo = (targetIndex, direction = null) => {
    if (animationLockedRef.current) return;

    const forward = (targetIndex - activeIndex + stopCount) % stopCount;
    const backward = (activeIndex - targetIndex + stopCount) % stopCount;
    const step = direction ?? (forward <= backward ? forward : -backward);
    if (step === 0) return;

    setDragX(0);
    setIsDragging(false);
    if (reducedMotion) {
      const nextPosition = stopCount + targetIndex;
      setPosition(nextPosition);
      return;
    }

    const nextPosition = position + step;
    animationLockedRef.current = true;
    setTransitionEnabled(true);
    setIsAnimating(true);
    setPosition(nextPosition);
  };

  const moveBy = (direction) => {
    const targetIndex = (activeIndex + direction + stopCount) % stopCount;
    navigateTo(targetIndex, direction);
  };

  const handleTransitionEnd = (event) => {
    if (event.target !== event.currentTarget || event.propertyName !== "transform") {
      return;
    }

    if (position < stopCount || position >= stopCount * 2) {
      const normalizedPosition = stopCount + activeIndex;
      setTransitionEnabled(false);
      setPosition(normalizedPosition);
      window.requestAnimationFrame(() => {
        setTransitionEnabled(true);
        animationLockedRef.current = false;
        setIsAnimating(false);
      });
      return;
    }

    animationLockedRef.current = false;
    setIsAnimating(false);
  };

  const handleKeyDown = (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveBy(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      moveBy(1);
    }
  };

  const handlePointerDown = (event) => {
    if (animationLockedRef.current || (event.pointerType === "mouse" && event.button !== 0)) {
      return;
    }

    pointerStartRef.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      horizontal: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event) => {
    const start = pointerStartRef.current;
    if (!start || start.pointerId !== event.pointerId) return;

    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    if (!start.horizontal && Math.abs(deltaX) > 8 && Math.abs(deltaX) > Math.abs(deltaY)) {
      start.horizontal = true;
      setIsDragging(true);
    }
    if (start.horizontal) setDragX(deltaX);
  };

  const finishPointer = (event, cancelled = false) => {
    const start = pointerStartRef.current;
    if (!start || start.pointerId !== event.pointerId) return;
    pointerStartRef.current = null;

    const deltaX = event.clientX - start.x;
    if (!cancelled && start.horizontal && Math.abs(deltaX) >= 48) {
      moveBy(deltaX < 0 ? 1 : -1);
    } else {
      setDragX(0);
      setIsDragging(false);
    }
  };

  return (
    <section
      aria-label="Walk through the clinic"
      className="w-full min-w-0 overflow-x-clip bg-white px-4 py-8 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#287539] sm:px-6 md:px-8 md:py-10 lg:px-12"
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      <SectionHeading
        eyebrow="Around the clinic"
        title="Walk through the clinic"
        description="Take a look around SPDMC, one stop at a time."
      />

      <div
        className="relative -mx-4 h-[240px] w-[calc(100%+2rem)] touch-pan-y overflow-hidden rounded-none bg-[#f3f4ef] sm:-mx-6 sm:h-[320px] sm:w-[calc(100%+3rem)] md:mx-0 md:h-[420px] md:w-full md:rounded-2xl lg:h-[460px]"
        onPointerCancel={(event) => finishPointer(event, true)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishPointer}
        style={{ touchAction: "pan-y" }}
      >
        <div
          aria-live="off"
          className="flex h-full will-change-transform"
          onTransitionEnd={handleTransitionEnd}
          style={{
            transform: `translate3d(calc(-${(position * 100) / loopedStops.length}% + ${dragX}px), 0, 0)`,
            transition:
              reducedMotion || isDragging || !transitionEnabled
                ? "none"
                : "transform 500ms ease-in-out",
            width: `${loopedStops.length * 100}%`,
          }}
        >
          {loopedStops.map((stop, slideIndex) => {
            const isCurrentSlide = slideIndex === position;
            return (
              <div
                aria-hidden={!isCurrentSlide}
                className="h-full min-w-0 shrink-0"
                key={`${slideIndex}-${stop.name}`}
                style={{ width: `${100 / loopedStops.length}%` }}
              >
                <img
                  alt={isCurrentSlide ? stop.alt : ""}
                  className="size-full select-none object-contain"
                  decoding="async"
                  draggable="false"
                  loading={Math.abs(slideIndex - position) <= 1 ? "eager" : "lazy"}
                  src={stop.image}
                />
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 sm:max-w-[58%]">
          <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.13em] text-[#287539]">
            {clinicTourStops[activeIndex].name}
          </p>
          <p
            aria-atomic="true"
            aria-live="polite"
            className="m-0 text-sm leading-[1.65] text-[#405146] sm:text-base"
          >
            {clinicTourStops[activeIndex].caption}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <span
            aria-label={`${activeIndex + 1} of ${stopCount}`}
            className="mr-1 text-sm font-semibold tabular-nums text-[#405146]"
          >
            {activeIndex + 1} of {stopCount}
          </span>
          <button
            className="inline-flex min-h-10 items-center justify-center rounded-lg border border-[#bdcfbf] bg-white px-4 text-sm font-semibold text-[#234d2d] transition-colors hover:bg-[#f0f5ee] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287539] disabled:cursor-wait disabled:opacity-60"
            disabled={isAnimating}
            onClick={() => moveBy(-1)}
            type="button"
          >
            Back
          </button>
          <button
            className="inline-flex min-h-10 items-center justify-center rounded-lg bg-[#163c23] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#215a31] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287539] disabled:cursor-wait disabled:opacity-60"
            disabled={isAnimating}
            onClick={() => moveBy(1)}
            type="button"
          >
            Next
          </button>
        </div>
      </div>

      <div
        aria-label="Choose a clinic tour stop"
        className="mt-5 flex max-w-full gap-3 overflow-x-auto overscroll-x-contain pb-2"
        ref={thumbnailRowRef}
        role="group"
      >
        {clinicTourStops.map((stop, index) => {
          const isActive = activeIndex === index;
          return (
            <button
              aria-label={`Go to stop ${index + 1}: ${stop.name}`}
              aria-pressed={isActive}
              className={`min-w-[104px] shrink-0 overflow-hidden rounded-t-lg border-b-[3px] bg-white text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287539] disabled:cursor-wait disabled:opacity-70 sm:min-w-[116px] ${isActive ? "border-[#163c23]" : "border-transparent hover:border-[#bdcfbf]"}`}
              disabled={isAnimating}
              key={stop.name}
              onClick={() => navigateTo(index)}
              ref={(element) => {
                thumbnailRefs.current[index] = element;
              }}
              type="button"
            >
              <img
                alt=""
                aria-hidden="true"
                className="h-14 w-full bg-[#f3f4ef] object-cover"
                loading="lazy"
                src={stop.image}
              />
              <span className="block truncate px-2 py-2 text-xs font-semibold text-[#405146]">
                {stop.name}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export default function AboutPage() {
  const mapUrl = `https://www.google.com/maps?q=${clinic.coordinates}&output=embed`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${clinic.coordinates}`;

  return (
    <main className="about-page w-full overflow-x-clip bg-[#f8f7f2] text-[#21352a]">
      <section className="relative isolate -mt-[80px] flex min-h-[320px] w-full items-end overflow-hidden bg-[#163c23] md:-mt-[88px] sm:min-h-[340px] md:min-h-[350px] lg:min-h-[360px]">
        <img
          className="absolute inset-0 size-full object-cover object-[center_72%]"
          src={mainBuilding}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-[#102719]/60" aria-hidden="true" />
        <div className="relative z-10 w-full px-4 pt-10 pb-8 sm:px-6 md:px-8 md:pb-10 lg:px-12">
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.15em] text-[#c9e7c8]">
            About Samuel P. Dizon Medical Clinic
          </p>
          <h1 className="mb-1 mt-0 max-w-[900px] font-serif text-[clamp(28px,5vw,60px)] font-medium leading-[1.05] tracking-[-0.03em] text-white">
            Care begins with listening.
          </h1>
          <p className="mb-3 mt-0 max-w-[760px] text-[13px] leading-[1.55] text-white/85 sm:text-sm md:text-[15px] md:leading-6">
            An Integrative Medicine &amp; Wellness Center in Olongapo City.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#22a12e] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#188c27] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              to="/services"
            >
              Explore clinic services <ArrowIcon />
            </Link>
            <a
              className="inline-flex min-h-10 items-center px-3 py-2 text-sm font-semibold text-white underline decoration-white/60 underline-offset-4 transition-colors hover:text-[#d5f0d3]"
              href="#story"
            >
              Meet Dr. Sam
            </a>
          </div>
        </div>
        <nav aria-label="Breadcrumb" className="absolute bottom-3 left-4 z-10 text-[11px] text-white/80 sm:bottom-4 sm:left-6 md:bottom-5 md:left-8 lg:left-12">
          <Link className="transition-colors hover:text-white" to="/">
            Home
          </Link>
          <span className="px-2 text-white/60" aria-hidden="true">
            /
          </span>
          <span className="font-medium text-white" aria-current="page">
            About
          </span>
        </nav>
      </section>

      <section
        className="grid w-full grid-cols-1 items-start gap-6 bg-white px-4 pt-8 pb-5 sm:px-6 md:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] md:gap-12 md:px-8 md:pt-10 md:pb-6 lg:gap-16 lg:px-12"
        id="story"
      >
        <div className="min-w-0 md:sticky md:top-28 md:self-start">
          <img
            className="mx-auto block aspect-square w-full max-w-[610px] rounded-t-[999px] rounded-b-2xl object-cover object-center"
            src={anotherHero}
            alt="Dr. Samuel P. Dizon"
            loading="lazy"
          />
          <blockquote className="mx-auto mb-0 mt-5 block w-full max-w-[610px] border-l-2 border-[#287539] pl-4 font-serif text-[17px] leading-[1.6] text-[#234d2d]">
            “Since then, we have been getting patients here and abroad. We have
            done free medical outreach and health lectures all over the
            country.”
            <cite className="mt-3 block text-right font-sans text-xs font-semibold not-italic text-[#65746a]">
              — by Doc. Samuel P. Dizon
            </cite>
          </blockquote>
        </div>

        <div className="min-w-0">
          <SectionHeading
            eyebrow="Dr. Samuel P. Dizon's story"
            title="A career in integrative medicine."
            description="Selected milestones in Dr. Dizon's education, training, and professional experience."
          />
          <div className="relative">
            <span
              className="absolute bottom-2 left-[5px] top-2 w-px bg-[#d9e4da]"
              aria-hidden="true"
            />
            <ol className="m-0 list-none p-0">
              {storyMilestones.map((milestone) => (
                <li
                  className="about-timeline-entry relative pb-6 pl-8 last:pb-0"
                  key={`${milestone.year}-${milestone.title}`}
                >
                  <span
                    className={`absolute left-0 top-2 size-3 rounded-full ring-4 ring-white ${milestone.emphasized ? "bg-[#287539]" : "bg-[#8eb895]"}`}
                    aria-hidden="true"
                  />
                  <article
                    className={
                      milestone.emphasized
                        ? "rounded-lg border-l-4 border-[#287539] bg-[#eef5eb] px-4 py-4 sm:px-5"
                        : "py-1"
                    }
                  >
                    <p className="mb-1 mt-0 font-serif text-[23px] font-semibold leading-tight text-[#248437]">
                      {milestone.year}
                    </p>
                    <h3 className="mb-1 mt-0 text-[16px] font-semibold leading-[1.45] text-[#21352a] sm:text-[17px]">
                      {milestone.title}
                    </h3>
                    <p className="m-0 text-sm leading-[1.65] text-[#718076]">
                      {milestone.description}
                    </p>
                  </article>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="relative isolate scroll-mt-24 w-full overflow-hidden bg-[#1F5E37] px-4 py-8 sm:px-6 md:px-8 md:py-12 lg:px-12">
        <img
          className="pointer-events-none absolute left-1/2 top-1/2 z-0 size-56 -translate-x-1/2 -translate-y-1/2 object-contain opacity-[0.09] sm:size-72 md:size-[420px]"
          src={shortLogo}
          alt=""
          aria-hidden="true"
        />
        <div className="relative z-10 mx-auto grid w-full grid-cols-1 items-center gap-7 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] md:gap-8 lg:gap-12">
          <div className="min-w-0">
            <p className="mb-3 text-[13px] font-bold uppercase tracking-[0.12em] text-[#c9e7c8]">
              Our approach
            </p>
            <h2 className="m-0 max-w-[760px] font-serif text-[clamp(30px,4vw,48px)] font-medium leading-[1.12] tracking-[-0.025em] text-white">
              Care for the whole person, one conversation at a time.
            </h2>
            <p className="mb-0 mt-4 max-w-[620px] text-base leading-[1.7] text-[#e0eadf] md:text-[17px]">
              A welcoming care experience starts with listening, respects each person's needs, and makes space for questions and learning.
            </p>

            <div className="mt-6 grid gap-5">
              {approaches.map((item) => (
                <article className="flex min-w-0 items-start gap-4" key={item.title}>
                  <span className="mt-0.5 grid size-12 shrink-0 place-items-center rounded-full bg-white text-[#1F5E37] shadow-[0_4px_14px_rgba(6,20,10,0.18)]">
                    <ApproachIcon name={item.icon} />
                  </span>
                  <div className="min-w-0">
                    <h3 className="mb-1 mt-0 font-serif text-[21px] font-medium leading-[1.25] text-white">
                      {item.title}
                    </h3>
                    <p className="mb-2 mt-0 text-base leading-[1.6] text-[#e0eadf]">
                      {item.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="min-w-0 overflow-hidden border border-white/20 bg-white shadow-[0_8px_24px_rgba(20,60,40,0.1)]">
            <img
              className="block aspect-[4/3] w-full object-cover md:aspect-square"
              src={doctorWithPatient}
              alt="Dr. Samuel P. Dizon speaking with a patient during a clinic visit"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      <section className="w-full bg-[#f8f7f2] px-0 py-8 md:py-10">
        <div className="mb-6 flex flex-col items-start justify-between gap-5 px-4 sm:flex-row sm:items-end sm:px-6 md:px-8 lg:px-12">
          <SectionHeading
            eyebrow="Services at a glance"
            title="Explore ways to care for your wellbeing."
            description="Browse the clinic's service categories, then visit the services page for more details."
          />
          <Link
            className="mb-8 inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg border border-[#cbd9cc] px-4 py-2.5 text-sm font-semibold text-[#234d2d] transition-colors hover:border-[#8cad91] hover:bg-white"
            to="/services"
          >
            View all services <ArrowIcon />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-0 sm:grid-cols-2 xl:grid-cols-4">
          {services.map((service) => {
            const visual = serviceVisuals[service.title];
            return (
              <Link
                className="group relative isolate flex min-h-[260px] min-w-0 flex-col justify-end overflow-hidden bg-[#163c23] text-white transition-[filter] duration-200 ease-out hover:brightness-105 motion-reduce:transition-none"
                key={service.title}
                to="/services"
              >
                <img
                  className="absolute inset-0 size-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  src={visual.image}
                  alt={visual.imageAlt}
                  loading="lazy"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-[#102719]/95 via-[#102719]/45 to-transparent" aria-hidden="true" />
                <span className="relative z-10 p-5 sm:p-6">
                  <strong className="block font-serif text-[22px] font-medium leading-tight">
                    {service.title}
                  </strong>
                  <span className="mt-2 block text-sm leading-[1.55] text-white/90">
                    {visual.description}
                  </span>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-white">
                    Read more <ArrowIcon />
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <ClinicTour />

      <section className="grid w-full grid-cols-1 gap-6 bg-[#f0f5ee] px-4 py-8 sm:px-6 md:grid-cols-[0.9fr_1.1fr] md:gap-8 md:px-8 md:py-10 lg:gap-12 lg:px-12">
        <div className="min-w-0">
          <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.15em] text-[#287539]">
            Visit us
          </p>
          <h2 className="mb-5 mt-0 font-serif text-[clamp(32px,4vw,48px)] font-medium leading-[1.12] tracking-[-0.025em] text-[#193b25]">
            Find the clinic in Olongapo City.
          </h2>
          <address className="mb-6 max-w-[560px] not-italic text-base leading-[1.75] text-[#405146] md:text-[17px]">
            {clinic.address}
          </address>

          <div className="mb-6 grid gap-3 sm:grid-cols-2">
            <a
              className="flex min-h-[64px] min-w-0 items-center gap-3 rounded-lg border border-[#d6e3d7] bg-white px-4 py-3 text-sm font-semibold text-[#234d2d] transition-colors hover:border-[#9ab99e]"
              href={`tel:${clinic.phone.replaceAll(" ", "")}`}
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#eaf4e9] text-[#287539]" aria-hidden="true">
                <svg viewBox="0 0 24 24" className="size-4 fill-none stroke-current stroke-[1.7] [stroke-linecap:round] [stroke-linejoin:round]">
                  <path d="M5 3h4l2 5-3 2a15 15 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2C10 20 4 14 3 5a2 2 0 0 1 2-2Z" />
                </svg>
              </span>
              <span className="min-w-0 break-words">{clinic.phone}</span>
            </a>
            <a
              className="flex min-h-[64px] min-w-0 items-center gap-3 rounded-lg border border-[#d6e3d7] bg-white px-4 py-3 text-sm font-semibold text-[#234d2d] transition-colors hover:border-[#9ab99e]"
              href={`mailto:${clinic.email}`}
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#eaf4e9] text-[#287539]" aria-hidden="true">
                <svg viewBox="0 0 24 24" className="size-4 fill-none stroke-current stroke-[1.7] [stroke-linecap:round] [stroke-linejoin:round]">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="m4 7 8 6 8-6" />
                </svg>
              </span>
              <span className="min-w-0 break-all">{clinic.email}</span>
            </a>
          </div>

          <div className="mb-7 flex flex-wrap gap-3">
            <Link
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#163c23] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#215a31]"
              to="/contact"
            >
              Contact the clinic <ArrowIcon />
            </Link>
            <a
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#bdcfbf] bg-transparent px-4 py-3 text-sm font-semibold text-[#234d2d] transition-colors hover:bg-white"
              href={facebookUrl}
              target="_blank"
              rel="noreferrer"
            >
              Message us on Facebook <ArrowIcon />
            </a>
          </div>

          <div className="rounded-xl border border-[#d6e3d7] bg-white p-4 sm:p-5">
            <h3 className="mb-3 mt-0 text-sm font-semibold text-[#21352a]">
              Clinic hours
            </h3>
            <ul className="m-0 grid list-none gap-0 p-0">
              {clinicHours.map((item) => (
                <li
                  className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1 border-t border-[#e8eee9] py-3 first:border-t-0 first:pt-0 last:pb-0"
                  key={item.label}
                >
                  <span className="text-sm font-medium text-[#405146]">
                    {item.label}
                  </span>
                  <span className="text-right text-sm font-semibold text-[#21352a]">
                    {item.time}
                  </span>
                  {item.location && (
                    <span className="col-span-2 text-xs leading-relaxed text-[#748178]">
                      {item.location}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex min-h-[360px] min-w-0 flex-col overflow-hidden rounded-2xl border border-[#d6e3d7] bg-white p-2.5 sm:min-h-[440px]">
          <iframe
            className="min-h-[300px] w-full flex-1 rounded-xl border-0 sm:min-h-[380px]"
            title="Map showing the SPDMC clinic location"
            loading="lazy"
            src={mapUrl}
            referrerPolicy="no-referrer-when-downgrade"
          />
          <a
            className="inline-flex min-h-12 items-center justify-between gap-3 px-3 text-sm font-semibold text-[#234d2d] hover:text-[#188b2b]"
            href={directionsUrl}
            target="_blank"
            rel="noreferrer"
          >
            Get directions <ArrowIcon />
          </a>
        </div>
      </section>
      <ContactCallout />
    </main>
  );
}
