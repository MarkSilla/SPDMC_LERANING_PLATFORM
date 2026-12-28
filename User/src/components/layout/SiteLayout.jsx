import { Link, Outlet } from "react-router-dom";
import Brand from "../brand/Brand";
import PrimaryNavigation from "./PrimaryNavigation";
import NavIcon from "./NavIcon";
import ImageDisclaimerNotice from "./ImageDisclaimerNotice";
import { clinic, clinicHours } from "../../data/clinic";

export default function SiteLayout() {
  return (
    <>
      <PrimaryNavigation />
      <Outlet />
      <ImageDisclaimerNotice />
      <footer className="relative isolate grid w-full grid-cols-1 gap-7 overflow-hidden bg-[#163c23] px-3 pt-6 pb-6 text-[13px] text-[#eaf2eb] sm:px-5 md:grid-cols-2 md:gap-9 xl:grid-cols-[1.15fr_1.2fr_1.2fr_0.7fr]">
        <div className="relative z-10 flex min-w-0 flex-col items-start">
          <Brand variant="footer" />
          <p className="mt-[13px] mb-[17px] text-xs text-[#d0ddd2]">
            Integrative Medicine &amp; Wellness Center
          </p>
          <a
            className="inline-flex min-h-11 items-center gap-2 rounded-[9px] border border-[#cfe8d2]/30 bg-white/5 px-3 py-2 text-[13px] font-semibold text-[#f4fbf5] transition hover:border-[#8fdfa0]/70 hover:bg-white/10"
            href="https://www.facebook.com/profile.php?id=61596750200917"
            target="_blank"
            rel="noreferrer"
            aria-label="Visit SPDMC on Facebook"
          >
            <svg className="size-[22px] shrink-0 rounded-full bg-[#1877f2] fill-white" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2v-2c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.3v3.2h2.8V21h3.4Z" />
            </svg>
            <span>Follow SPDMC on Facebook</span>
            <span className="text-sm text-[#9ae6a6]" aria-hidden="true">
              ↗
            </span>
          </a>
        </div>
        <div className="relative z-10 flex min-w-0 flex-col items-start [&_b]:my-2 [&_b]:text-[13px] [&_b]:tracking-[0.03em] [&_b]:text-white [&_p]:mb-[9px] [&_p]:mt-0 [&_p]:leading-relaxed [&_p]:text-[#d0ddd2]">
          <b className="inline-flex items-center gap-2">
            <svg className="size-[18px] shrink-0 text-[#eaf2eb]" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 22s8-7.1 8-13A8 8 0 1 0 4 9c0 5.9 8 13 8 13Z" fill="currentColor" />
              <circle cx="12" cy="9" r="2.5" fill="#163c23" />
            </svg>
            Visit the clinic
          </b>
          <p className="inline-flex items-start gap-2"><NavIcon name="location" /><span>{clinic.address}</span></p>
          <a className="mb-1 inline-flex min-h-11 items-center gap-2 break-words leading-relaxed text-[#d0ddd2] hover:text-[#8fdfa0]" href={`tel:${clinic.phone.replaceAll(" ", "")}`}>
            <NavIcon name="phone" />
            {clinic.phone}
          </a>
          <a className="mb-1 inline-flex min-h-11 items-center gap-2 break-words leading-relaxed text-[#d0ddd2] hover:text-[#8fdfa0]" href={`mailto:${clinic.email}`}>
            <NavIcon name="contact" />
            {clinic.email}
          </a>
        </div>
        <div className="relative z-10 flex min-w-0 flex-col items-start [&_b]:my-2 [&_b]:text-[13px] [&_b]:tracking-[0.03em] [&_b]:text-white [&_p]:mb-[9px] [&_p]:mt-0 [&_p]:leading-relaxed [&_p]:text-[#d0ddd2]">
          <b className="inline-flex items-center gap-2"><NavIcon name="clock" />Clinic hours</b>
          {clinicHours.map((x) => (
            <p key={x.label}>
              {x.label}: {x.time}
            </p>
          ))}
        </div>
        <div className="relative z-10 flex min-w-0 flex-col items-start [&_b]:my-2 [&_b]:text-[13px] [&_b]:tracking-[0.03em] [&_b]:text-white">
          <b className="inline-flex items-center gap-2"><NavIcon name="home" />Explore SPDMC</b>
          <Link className="mb-1 inline-flex min-h-11 items-center gap-2 text-[#d0ddd2] hover:text-[#8fdfa0]" to="/videos"><NavIcon name="videos" />Video library</Link>
          <Link className="mb-1 inline-flex min-h-11 items-center gap-2 text-[#d0ddd2] hover:text-[#8fdfa0]" to="/health-awareness"><NavIcon name="gallery" />Health gallery</Link>
          <Link className="mb-1 inline-flex min-h-11 items-center gap-2 text-[#d0ddd2] hover:text-[#8fdfa0]" to="/clinic-highlights"><NavIcon name="highlights" />Clinic highlights</Link>
          <Link className="mb-1 inline-flex min-h-11 items-center gap-2 text-[#d0ddd2] hover:text-[#8fdfa0]" to="/about"><NavIcon name="about" />About the clinic</Link>
          <Link className="mb-1 inline-flex min-h-11 items-center gap-2 text-[#d0ddd2] hover:text-[#8fdfa0]" to="/services"><NavIcon name="services" />Our services</Link>
        </div>
      </footer>
    </>
  );
}
