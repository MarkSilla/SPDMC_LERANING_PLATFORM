import { Link } from "react-router-dom";
import ContactCallout from "../components/layout/ContactCallout";
import PatientStoriesCarousel from "../components/highlights/PatientStoriesCarousel";
import { patientStoryVideos } from "../data/patientStories";
import clinicSign from "../assets/Green SPDMC Medical Clinic Sign.png";

export default function ClinicHighlightsPage() {
  return (
    <main className="clinic-highlights-page awareness-page min-h-[65vh] w-full pb-0">
      <header className="relative isolate -mt-[80px] overflow-hidden bg-[#1F5E37] px-3 pt-[96px] pb-10 text-center text-white sm:px-5 md:-mt-[88px] md:pt-[112px] md:pb-12">
        <img
          className="pointer-events-none absolute inset-0 size-full scale-105 object-cover object-center blur-[2px]"
          src={clinicSign}
          alt=""
          aria-hidden="true"
        />
        <span className="pointer-events-none absolute inset-0 bg-[#1F5E37]/75 backdrop-blur-[2px]" aria-hidden="true" />
        <div className="relative z-10 mx-auto w-full">
          <small className="text-[11px] font-medium text-white/80 md:text-[13px]">
            Patient stories
          </small>
          <h1 className="mx-auto my-2 w-full font-serif text-[clamp(24px,5vw,52px)] font-medium leading-[1.1] tracking-[-0.03em] text-white">
            Hear from our patients
          </h1>
          <p className="mx-auto max-w-[620px] text-[13px] leading-[1.6] text-white/85 sm:text-sm md:text-base md:leading-[1.8]">
            Real experiences shared by people who visited the clinic.
          </p>
        </div>
        <nav aria-label="Breadcrumb" className="absolute bottom-3 left-3 z-10 text-left text-[11px] text-white/80 sm:bottom-4 sm:left-5">
          <Link className="transition-colors hover:text-white" to="/">
            Home
          </Link>
          <span className="px-2 text-white/60" aria-hidden="true">
            /
          </span>
          <span className="font-medium text-white" aria-current="page">
            Patient stories
          </span>
        </nav>
      </header>

      <PatientStoriesCarousel stories={patientStoryVideos} />

      <div className="mx-auto mb-6 w-full max-w-[1680px] px-4 sm:px-6 lg:px-8">
        <p
          className="border-l-4 border-spdmc-green bg-[#eaf4e9] p-4 text-[14px] leading-[1.6] text-[#405443]"
          role="note"
        >
          Individual experiences vary. These stories are not medical advice.
        </p>
      </div>

      <ContactCallout />
    </main>
  );
}
