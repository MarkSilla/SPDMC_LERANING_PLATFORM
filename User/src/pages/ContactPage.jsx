import { clinic } from "../data/clinic";
import HoursTable from "../components/clinic/HoursTable";
import clinicLocationImage from "../assets/Clinic_Loc.jpg";
import shortLogo from "../assets/Short_Logo.png";

function ContactIcon({ name }) {
  const icons = {
    location: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    directions: <><path d="M12 19V5" /><path d="m6 11 6-6 6 6" /></>,
    clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3 2" /></>,
    phone: <path d="M7 3.5 4.5 5c-.9.5-.7 2.6.2 4.7 1.8 4.1 5.5 7.8 9.6 9.6 2.1.9 4.2 1.1 4.7.2l1.5-2.5-4.2-2.4-1.7 1.7a15 15 0 0 1-5.7-5.7l1.7-1.7L8.2 4.7Z" />,
    email: <><rect x="3.5" y="5" width="17" height="14" rx="1.5" /><path d="m4 6 8 7 8-7" /></>,
  };

  return (
    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-[#1F5E37] text-white" aria-hidden="true">
      <svg className="size-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        {icons[name]}
      </svg>
    </span>
  );
}

export default function ContactPage() {
  return (
    <main className="contact-page min-h-[65vh] w-full bg-[#f8f7f2] text-[#21352a]">
      <section className="contact-hero relative isolate -mt-[80px] flex min-h-[320px] w-full items-end overflow-hidden bg-[#163c23] md:-mt-[88px] sm:min-h-[340px] md:min-h-[360px]">
        <img className="absolute inset-0 size-full object-cover object-[center_54%]" src={clinicLocationImage} alt="" aria-hidden="true" fetchPriority="high" />
        <span className="absolute inset-0 bg-gradient-to-r from-[#102719]/90 via-[#102719]/65 to-[#102719]/20" aria-hidden="true" />
        <div className="relative z-10 w-full px-4 pt-24 pb-10 text-left sm:px-6 md:px-8 md:py-12 lg:px-12">
          <small className="text-[11px] font-bold tracking-[0.13em] text-white/85">VISIT THE CLINIC</small>
          <h1 className="mb-0 mt-1.5 font-serif text-[clamp(27px,3.2vw,40px)] font-medium leading-tight text-white">Care, close to home.</h1>
          <p className="mb-5 mt-3 max-w-[680px] text-base leading-[1.7] text-white/90">{clinic.address}</p>
          <a
            className="inline-flex min-h-11 items-center gap-2 rounded-[7px] bg-white px-4 py-3 text-sm font-semibold text-[#234d2d] shadow-lg transition-colors hover:bg-[#eef5eb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            target="_blank"
            rel="noreferrer"
            href={`https://www.google.com/maps/dir/?api=1&destination=${clinic.coordinates}`}
          >
            Plan your visit <span aria-hidden="true">→</span>
          </a>
        </div>
        <nav aria-label="Breadcrumb" className="absolute bottom-3 left-3 z-10 text-[11px] text-white/80 sm:bottom-4 sm:left-5">
          <a className="transition-colors hover:text-white" href="/">Home</a>
          <span className="px-2 text-white/60" aria-hidden="true">/</span>
          <span className="font-medium text-white" aria-current="page">Contact</span>
        </nav>
      </section>

      <section className="w-full bg-[#f8f7f2] px-4 py-8 text-[#21352a] sm:px-6 md:px-8 md:py-10" aria-labelledby="contact-location-title">
        <div className="grid w-full grid-cols-1 items-start gap-7 lg:grid-cols-2 lg:gap-10">
          <div className="min-w-0">
            <h2 className="mb-2 mt-0 font-serif text-[clamp(26px,3.2vw,38px)] font-medium leading-tight" id="contact-location-title">Visit us in Olongapo City</h2>
            <div className="flex items-start gap-3">
              <ContactIcon name="location" />
              <p className="mb-2 mt-0 pt-1 text-[15px] leading-relaxed sm:text-base">{clinic.address}</p>
            </div>
            <a
              className="mt-1 inline-flex min-h-11 items-center gap-3 text-sm font-medium text-spdmc-dark underline decoration-[#9bb99e] underline-offset-4 hover:text-[#123d23]"
              href={`https://www.google.com/maps/dir/?api=1&destination=${clinic.coordinates}`}
              target="_blank"
              rel="noreferrer"
            >
              <ContactIcon name="directions" />
              Get directions
            </a>

            <div className="mt-5 border-t border-[#cbd8cc] pt-5">
              <HoursTable variant="plain" icon={<ContactIcon name="clock" />} />
            </div>

            <div className="mt-5 flex flex-col text-sm sm:flex-row sm:items-center sm:gap-8">
              <a className="inline-flex min-h-11 items-center gap-3 text-spdmc-dark underline decoration-[#9bb99e] underline-offset-4 hover:text-[#123d23]" href={`tel:${clinic.phone.replaceAll(" ", "")}`}>
                <ContactIcon name="phone" />
                {clinic.phone}
              </a>
              <a className="inline-flex min-h-11 items-center gap-3 break-all text-spdmc-dark underline decoration-[#9bb99e] underline-offset-4 hover:text-[#123d23]" href={`mailto:${clinic.email}`}>
                <ContactIcon name="email" />
                {clinic.email}
              </a>
            </div>
          </div>

          <iframe
            className="block h-[300px] w-full border-0 bg-[#e2e5e1] sm:h-[360px] lg:h-full lg:min-h-[480px]"
            title="Map showing the SPDMC clinic location"
            loading="lazy"
            src={`https://maps.google.com/maps?q=${clinic.coordinates}&z=16&output=embed`}
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>

      <section className="relative isolate w-full overflow-hidden border-t border-white/15 bg-[#1F5E37] px-4 py-8 text-white sm:px-6 md:px-8 md:py-10" aria-labelledby="contact-form-title">
        <img
          className="pointer-events-none absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 object-contain opacity-[0.1] md:h-32 md:w-32"
          src={shortLogo}
          alt=""
          aria-hidden="true"
        />
        <div className="relative z-10 grid w-full grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-12">
          <div>
            <h2 className="mb-2 mt-0 font-serif text-[clamp(26px,3.2vw,38px)] font-medium leading-tight text-white" id="contact-form-title">Send a message</h2>
            <p className="m-0 max-w-[380px] text-[15px] leading-relaxed text-white/85 sm:text-base">Leave a note and the clinic team will get back to you.</p>
          </div>
          <div className="flex min-w-0 flex-col items-start gap-4">
            <p className="m-0 max-w-[540px] text-[15px] leading-relaxed text-white/85 sm:text-base">
              Your email app will open with the clinic address and a subject line ready. Add your message and send it when you’re ready.
            </p>
            <a
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-[#1F5E37] transition-colors hover:bg-[#eaf4e9] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white"
              href={`mailto:${clinic.email}?subject=${encodeURIComponent("Clinic inquiry")}`}
            >
              Email the clinic <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
