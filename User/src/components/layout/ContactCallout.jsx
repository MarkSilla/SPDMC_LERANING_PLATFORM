import { Link } from "react-router-dom";
import shortLogo from "../../assets/Short_Logo.png";

export default function ContactCallout() {
  return (
    <section
      className="relative isolate w-full overflow-hidden bg-[#1F5E37] px-3 py-8 text-white sm:px-5 md:py-11"
      aria-labelledby="contact-callout-title"
    >
      <img
        className="pointer-events-none absolute left-1/2 top-1/2 h-36 w-36 -translate-x-1/2 -translate-y-1/2 object-contain opacity-[0.09] md:h-40 md:w-40"
        src={shortLogo}
        alt=""
        aria-hidden="true"
      />
      <div className="relative z-10 mx-auto grid w-full max-w-[1200px] grid-cols-1 items-center gap-7 md:grid-cols-[minmax(0,1fr)_auto] md:gap-10">
        <div className="min-w-0">
          <small className="inline-flex rounded-full bg-white/[0.14] px-3 py-1.5 text-[13px] font-medium tracking-[0.08em] text-white">
            Questions?
          </small>
          <h2
            className="my-3 font-serif text-[clamp(28px,3.2vw,40px)] font-medium leading-[1.15] text-white"
            id="contact-callout-title"
          >
            Talk with Samuel P. Dizon Medical Clinic (SPDMC)
          </h2>
          <p className="mb-0 mt-2 max-w-[620px] text-base leading-[1.7] text-white/[0.88]">
            Contact SPDMC for service details and clinic information.
          </p>
        </div>
        <div className="flex items-center md:justify-end">
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-[#1F5E37] transition-colors hover:bg-[#eaf4e9] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-reduce:transition-none md:min-h-12 md:rounded-xl md:px-5 md:py-3 md:text-base"
            to="/contact"
          >
            Contact the clinic
          </Link>
        </div>
      </div>
    </section>
  );
}
