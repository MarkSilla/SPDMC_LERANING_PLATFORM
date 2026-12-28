import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import ContactCallout from "../components/layout/ContactCallout";
import { serviceCategories } from "../data/serviceCatalog";
import clinicSign from "../assets/Green SPDMC Medical Clinic Sign.png";

const healthConcerns = [
  "Heart disease",
  "Diabetes",
  "High blood pressure",
  "Different types of cancers",
  "Kidney disease",
  "Brain tumors",
  "Lupus",
  "Psoriasis",
  "Liver cirrhosis",
  "Myoma",
  "Infertility",
  "Infections",
];

const programIntro = "TODO: clinic to provide";
const programImage = null;
const programHighlights = [
  { label: "Integrative medicine", to: "/services" },
  { label: "Clinic services", to: "/health-awareness" },
  { label: "Health education", to: "/videos" },
];

const hasContent = (value) =>
  typeof value === "string" && value.trim() !== "" && !/^TODO\b/i.test(value.trim());

const getServiceSelection = (serviceId) => {
  for (const category of serviceCategories) {
    const service = category.services.find((item) => item.id === serviceId);
    if (service) return { category, service };
  }
  return null;
};

function ArrowIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 shrink-0">
      <path d="M5 12h14m-7-7 7 7-7 7" className="fill-none stroke-current stroke-[1.7] [stroke-linecap:round] [stroke-linejoin:round]" />
    </svg>
  );
}

function AskClinicButton({ service }) {
  return (
    <Link
      className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-spdmc-dark px-4 py-3 text-center text-base font-semibold text-white transition-colors hover:bg-[#176b28] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spdmc-dark motion-reduce:transition-none"
      to={`/contact?service=${encodeURIComponent(service.name)}`}
    >
      Ask the clinic about this <ArrowIcon />
    </Link>
  );
}

function ChevronIcon({ className = "" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`size-4 shrink-0 fill-none stroke-current stroke-[1.7] transition-transform [stroke-linecap:round] [stroke-linejoin:round] motion-reduce:transition-none ${className}`}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function CategoryIcon({ name }) {
  const paths = {
    droplet: <path d="M12 3.5S6.5 10 6.5 14a5.5 5.5 0 0 0 11 0c0-4-5.5-10.5-5.5-10.5Z" />,
    sparkles: (
      <>
        <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
        <path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" />
      </>
    ),
    activity: <path d="M3 12h4l3-8 4 16 3-8h4" />,
    wind: (
      <>
        <path d="M3 8h12a3 3 0 1 0-3-3" />
        <path d="M2 12h17a3 3 0 1 1-3 3" />
        <path d="M4 16h7a3 3 0 1 1-3 3" />
      </>
    ),
  };

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 fill-none stroke-current stroke-[1.6] [stroke-linecap:round] [stroke-linejoin:round]">
      {paths[name] || paths.activity}
    </svg>
  );
}

function ServiceIcon({ name, className = "size-10" }) {
  const paths = {
    enema: <><path d="M8 4.5a4 4 0 0 1 8 0v2.2l1.4 1.4a2.2 2.2 0 0 1-1.6 3.8H8.2a2.2 2.2 0 0 1-1.6-3.8L8 6.7V4.5Z" /><path d="M12 12v3.2c0 1.3.8 2.1 2 2.1h2v3" /></>,
    footbath: <><path d="M3.5 13h17l-1.7 7H5.2l-1.7-7Z" /><path d="M7 12.5c.3-2.8 1.4-4.5 3-4.5 1 0 1.5.7 2 1.5.5-.8 1.1-1.5 2-1.5 1.6 0 2.7 1.7 3 4.5" /><path d="M8 16h.01M12 16h.01M16 16h.01" /></>,
    mat: <><rect x="3.5" y="5" width="17" height="14" rx="2.5" /><path d="M7 9c1.2 1 1.2 2 0 3s-1.2 2 0 3M12 9c1.2 1 1.2 2 0 3s-1.2 2 0 3M17 9c1.2 1 1.2 2 0 3s-1.2 2 0 3" /></>,
    charcoal: <><path d="m12 3 7 4v8l-7 5-7-5V7l7-4Z" /><path d="m9 8 6 8M15 8l-6 8" /></>,
    steam: <><path d="M5 14h14l-1.4 6H6.4L5 14Z" /><path d="M8 11c-1-1.2-1-2.3 0-3.5M12 11c-1-1.2-1-2.3 0-3.5M16 11c-1-1.2-1-2.3 0-3.5" /></>,
    scrub: <><rect x="6" y="9" width="12" height="9" rx="2" /><path d="M8 9V6m3 3V5m3 4V5m3 4V6M8 18l-1 2m4-2-.5 2m4-2 .5 2m2-2 1 2" /></>,
    salt: <><path d="m5 19 4-8 3 5 3-9 4 12H5Z" /><path d="m8.5 7 .7-1.5M12 5l.5-1.5M16 5l.7-1.5" /></>,
    needle: <><path d="m6 18 11-11M14 5l5 5M4.5 19.5l3-3" /><path d="M5 7h5m-2.5-2.5v5" /></>,
    tens: <><rect x="4" y="6" width="6" height="8" rx="2" /><rect x="14" y="10" width="6" height="8" rx="2" /><path d="M7 14v3a2 2 0 0 0 2 2h3m2-9V7a2 2 0 0 0-2-2h-2" /></>,
    device: <><rect x="6" y="3.5" width="12" height="17" rx="2.5" /><path d="M9 7h6v4H9zM8.5 15h7M10 17.5h4" /></>,
    electrodes: <><path d="M8 4v3m8-3v3M6 8h4v5H6zM14 8h4v5h-4z" /><path d="M8 13v2a4 4 0 0 0 8 0v-2M12 19v2" /></>,
    nose: <><path d="M12 3c-.5 4-1 7-2.8 9.7-.9 1.4-.3 2.6 1.1 2.7h3.3c1.3 0 1.9-1 1-2.2L13 11" /><path d="M8 18c1.1 1.4 2.5 2 4 2s2.9-.6 4-2M4 7h3m10 0h3M5.5 4.5l2 2m9-2-2 2" /></>,
    chamber: <><rect x="3" y="7" width="18" height="10" rx="5" /><path d="M7 7v10m10-10v10M10 10h4m-4 4h4" /></>,
  };

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`${className} fill-none stroke-current stroke-[1.1] [stroke-linecap:round] [stroke-linejoin:round]`}>
      {paths[name] || paths.device}
    </svg>
  );
}

function InlineServiceDetail({ category, service, onBack, headingRef }) {
  const serviceImage = service.image;
  const details = [
    ["What it is", service.what],
    ["What to expect in a session", service.session],
  ].filter(([, value]) => hasContent(value));
  const quickFacts = [
    ["Duration", service.duration],
    ["Good to know", service.goodToKnow],
  ].filter(([, value]) => hasContent(value));
  const hasWhatItIs = details.some(([heading]) => heading === "What it is");

  return (
    <article className="min-h-[560px]">
          <nav className="mb-4 text-sm text-[#287539]" aria-label="Breadcrumb">
        <ol className="m-0 flex flex-wrap items-center gap-x-2 gap-y-1 p-0 [list-style:none]">
          <li>Services</li>
          <li aria-hidden="true">›</li>
          <li>
              <button className="inline-flex min-h-11 items-center rounded-sm text-left underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spdmc-green" type="button" onClick={onBack}>
              {category.name}
            </button>
          </li>
          <li aria-hidden="true">›</li>
          <li className="font-medium text-[#21352a]" aria-current="page">{service.name}</li>
        </ol>
      </nav>

      <section className="relative isolate flex h-[200px] w-full overflow-hidden rounded-[24px] bg-[#1F5E37] md:h-[260px]" aria-labelledby="service-detail-title">
        {serviceImage ? (
          <img
            className="absolute inset-0 -z-20 size-full object-cover"
            src={serviceImage}
            alt={service.name}
            style={{ objectPosition: service.imagePosition || "center" }}
          />
        ) : (
          <>
            <div className="absolute inset-y-0 right-0 -z-10 flex w-[58%] items-center justify-center text-white/[0.13] md:w-[42%]" aria-hidden="true">
              <ServiceIcon name={service.icon || category.icon} className="size-36 md:size-56" />
            </div>
          </>
        )}
        {serviceImage && <div className="absolute inset-0 z-0 bg-[linear-gradient(to_bottom,rgba(15,50,30,0.12)_8%,rgba(15,50,30,0.4)_43%,rgba(15,50,30,0.9)_100%)]" aria-hidden="true" />}
        <div className="relative z-10 flex w-full flex-col items-center justify-center p-5 text-center text-white md:p-8">
          <p className="mb-2 mt-0 text-[13px] font-semibold uppercase tracking-[0.12em] text-white">{category.name}</p>
          <h3 ref={headingRef} className="m-0 font-serif text-[34px] font-medium leading-[1.08] text-white focus:outline-none md:text-[48px]" id="service-detail-title" tabIndex={-1}>
            {service.name}
          </h3>
          {hasContent(service.short) && (
            <p className="mb-0 mt-3 line-clamp-2 max-w-3xl text-[17px] leading-[1.5] text-white/90">{service.short}</p>
          )}
        </div>
      </section>

      <div className={`mt-6 grid grid-cols-1 items-start gap-6 lg:gap-8 ${service.benefits?.length ? "lg:grid-cols-2" : "lg:grid-cols-[minmax(0,1fr)_300px]"}`}>
        <div className="min-w-0 space-y-6">
          {details.map(([heading, value]) => (
            <section key={heading}>
              <h4 className="mb-2 mt-0 font-serif text-xl font-medium text-[#21352a]">{heading}</h4>
              <p className="m-0 text-base leading-[1.7] text-[#526158]">{value}</p>
              {heading === "What it is" && <AskClinicButton service={service} />}
            </section>
          ))}
          {!hasWhatItIs && <AskClinicButton service={service} />}
        </div>

        {service.benefits?.length > 0 && (
          <section className="min-w-0">
            <h4 className="mb-2 mt-0 font-serif text-xl font-medium text-[#21352a]">Benefits</h4>
            <ul className="m-0 grid list-disc gap-2 pl-5 text-base leading-[1.65] text-[#526158] marker:text-[#287539]">
              {service.benefits.map((benefit) => <li key={benefit}>{benefit}</li>)}
            </ul>
          </section>
        )}

        <aside className={`self-start rounded-[20px] bg-white p-5 shadow-[0_8px_24px_rgba(20,60,40,0.08)] ${service.benefits?.length ? "lg:col-span-2" : "lg:sticky lg:top-24"}`}>
          {quickFacts.length > 0 && (
            <h4 className="mb-4 mt-0 font-serif text-xl font-medium text-[#21352a]">Quick facts</h4>
          )}
          {quickFacts.map(([heading, value]) => (
            <section className="mb-4 border-b border-[#e8eee9] pb-4 last:border-0 last:pb-0" key={heading}>
              <h5 className="mb-1 mt-0 text-[13px] font-semibold text-[#21352a]">{heading}</h5>
              <p className="m-0 text-base leading-[1.65] text-[#526158]">{value}</p>
            </section>
          ))}
          <p className="mb-0 mt-4 border-t border-[#e8eee9] pt-4 text-base leading-[1.65] text-[#526158]">
            Our services support, and do not replace, care from your physician.
          </p>
        </aside>
      </div>
    </article>
  );
}

function MobileServiceDetails({ service }) {
  const serviceImage = service.image;
  const details = [
    ["What it is", service.what],
    ["What to expect in a session", service.session],
  ].filter(([, value]) => hasContent(value));
  const quickFacts = [
    ["Duration", service.duration],
    ["Good to know", service.goodToKnow],
  ].filter(([, value]) => hasContent(value));

  return (
    <article
      className="scroll-mt-24 border-t border-[#e5ece6] bg-[#fbfdfb] p-3 sm:p-4"
      id={`mobile-service-details-${service.id}`}
      aria-label={`${service.name} details`}
    >
      {serviceImage && (
        <img
          className="mb-4 aspect-[16/9] w-full rounded-xl object-cover"
          src={serviceImage}
          alt={service.name}
          style={{ objectPosition: service.imagePosition || "center" }}
        />
      )}

      {details.map(([heading, value]) => (
        <section className="mb-4 last:mb-0" key={heading}>
          <h4 className="mb-1 mt-0 font-serif text-lg font-medium text-[#21352a]">{heading}</h4>
          <p className="m-0 text-base leading-[1.65] text-[#526158]">{value}</p>
        </section>
      ))}
      {service.benefits?.length > 0 && (
        <section className="mb-4">
          <h4 className="mb-2 mt-0 font-serif text-lg font-medium text-[#21352a]">Benefits</h4>
          <ul className="m-0 grid list-disc gap-2 pl-5 text-base leading-[1.6] text-[#526158] marker:text-[#287539]">
            {service.benefits.map((benefit) => <li key={benefit}>{benefit}</li>)}
          </ul>
        </section>
      )}

      {quickFacts.length > 0 && (
        <section className="mb-4 rounded-xl bg-white p-3">
          <h4 className="mb-2 mt-0 font-serif text-lg font-medium text-[#21352a]">Quick facts</h4>
          <div className="grid gap-3">
            {quickFacts.map(([heading, value]) => (
              <div key={heading}>
                <h5 className="mb-1 mt-0 text-[13px] font-semibold text-[#21352a]">{heading}</h5>
                <p className="m-0 text-base leading-[1.55] text-[#526158]">{value}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <Link
        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-spdmc-dark px-4 py-3 text-center text-base font-semibold text-white transition-colors hover:bg-[#176b28] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spdmc-dark motion-reduce:transition-none"
        to={`/contact?service=${encodeURIComponent(service.name)}`}
      >
        Ask the clinic about this <ArrowIcon />
      </Link>
      <p className="mb-0 mt-3 text-base leading-[1.55] text-[#526158]">
        Our services support, and do not replace, care from your physician.
      </p>
    </article>
  );
}

export default function ServicesPage() {
  const location = useLocation();
  const initialService = () => {
    const serviceId = new URLSearchParams(window.location.hash.slice(1)).get("service");
    return getServiceSelection(serviceId);
  };
  const initialCategoryId = () => {
    const hashParams = new URLSearchParams(window.location.hash.slice(1));
    const linkedService = getServiceSelection(hashParams.get("service"));
    if (linkedService) return linkedService.category.id;
    const hashCategory = hashParams.get("category");
    return serviceCategories.some((category) => category.id === hashCategory)
      ? hashCategory
      : serviceCategories[0].id;
  };
  const [selectedCategoryId, setSelectedCategoryId] = useState(initialCategoryId);
  const [expandedCategoryId, setExpandedCategoryId] = useState(initialCategoryId);
  const [categoryPanelVisible, setCategoryPanelVisible] = useState(true);
  const [selectedService, setSelectedService] = useState(initialService);
  const [showAllConcerns, setShowAllConcerns] = useState(false);
  const serviceDetailHeadingRef = useRef(null);
  const serviceCardRefs = useRef(new Map());
  const categoryTabRefs = useRef([]);
  const categoryAccordionRefs = useRef(new Map());
  const mobileServiceRefs = useRef(new Map());
  const fadeFrameRef = useRef(0);

  useEffect(() => () => window.cancelAnimationFrame(fadeFrameRef.current), []);

  useEffect(() => {
    if (selectedService && window.matchMedia("(min-width: 768px)").matches) {
      serviceDetailHeadingRef.current?.focus({ preventScroll: true });
    }
  }, [selectedService]);

  useEffect(() => {
    const hashParams = new URLSearchParams(location.hash.slice(1));
    const linkedService = getServiceSelection(hashParams.get("service"));
    if (linkedService) {
      setSelectedService(linkedService);
      setSelectedCategoryId(linkedService.category.id);
      setExpandedCategoryId(linkedService.category.id);
      setCategoryPanelVisible(true);
      if (window.matchMedia("(max-width: 767px)").matches) {
        window.requestAnimationFrame(() => {
          scrollIntoView(mobileServiceRefs.current.get(linkedService.service.id));
        });
      }
      return;
    }

    const hashCategory = hashParams.get("category");
    const linkedCategory = serviceCategories.find((category) => category.id === hashCategory);
    if (linkedCategory) {
      setSelectedService(null);
      setSelectedCategoryId(linkedCategory.id);
      setExpandedCategoryId(linkedCategory.id);
      setCategoryPanelVisible(true);
      if (window.matchMedia("(max-width: 767px)").matches) {
        window.requestAnimationFrame(() => {
          scrollIntoView(categoryAccordionRefs.current.get(linkedCategory.id));
        });
      }
      return;
    }

    if (!location.hash) {
      setSelectedService(null);
      setSelectedCategoryId(serviceCategories[0].id);
      setExpandedCategoryId(serviceCategories[0].id);
      setCategoryPanelVisible(true);
    }
  }, [location.hash]);

  const updateSectionHash = (parameter, value) => {
    const url = new URL(window.location.href);
    url.hash = new URLSearchParams({ [parameter]: value }).toString();
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  };

  const clearSectionHash = () => {
    const url = new URL(window.location.href);
    url.hash = "";
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}`);
  };

  const scrollIntoView = (node) => {
    window.requestAnimationFrame(() => {
      node?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const toggleMobileCategory = (categoryId) => {
    const willOpen = expandedCategoryId !== categoryId;
    setSelectedCategoryId(categoryId);
    setExpandedCategoryId(willOpen ? categoryId : null);
    setSelectedService(null);
    if (willOpen) {
      updateSectionHash("category", categoryId);
      scrollIntoView(categoryAccordionRefs.current.get(categoryId));
    } else {
      clearSectionHash();
    }
  };

  const toggleMobileService = (category, service) => {
    if (selectedService?.service.id === service.id) {
      setSelectedService(null);
      updateSectionHash("category", category.id);
      return;
    }

    setSelectedCategoryId(category.id);
    setExpandedCategoryId(category.id);
    setSelectedService({ category, service });
    updateSectionHash("service", service.id);
    scrollIntoView(mobileServiceRefs.current.get(service.id));
  };

  const fadePanelIn = () => {
    window.cancelAnimationFrame(fadeFrameRef.current);
    fadeFrameRef.current = window.requestAnimationFrame(() => {
      fadeFrameRef.current = window.requestAnimationFrame(() => setCategoryPanelVisible(true));
    });
  };

  const selectCategory = (categoryId) => {
    if (categoryId === selectedCategoryId && !selectedService) {
      setExpandedCategoryId((currentId) => currentId === categoryId ? null : categoryId);
      return;
    }
    setExpandedCategoryId(categoryId);
    setCategoryPanelVisible(false);
    setSelectedCategoryId(categoryId);
    setSelectedService(null);
    updateSectionHash("category", categoryId);
    fadePanelIn();
  };

  const openServiceDetails = (category, service) => {
    setCategoryPanelVisible(false);
    setSelectedCategoryId(category.id);
    setSelectedService({ category, service });
    updateSectionHash("service", service.id);
    fadePanelIn();
  };

  const backToCategory = () => {
    if (!selectedService) return;
    const serviceId = selectedService.service.id;
    const categoryId = selectedService.category.id;
    setCategoryPanelVisible(false);
    setSelectedService(null);
    setSelectedCategoryId(categoryId);
    updateSectionHash("category", categoryId);
    fadePanelIn();
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        serviceCardRefs.current.get(serviceId)?.focus({ preventScroll: true });
      });
    });
  };

  const handleCategoryKeyDown = (event, index) => {
    let nextIndex = index;
    if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = serviceCategories.length - 1;
    else if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      nextIndex = (index + 1) % serviceCategories.length;
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      nextIndex = (index - 1 + serviceCategories.length) % serviceCategories.length;
    } else {
      return;
    }

    event.preventDefault();
    selectCategory(serviceCategories[nextIndex].id);
    categoryTabRefs.current[nextIndex]?.focus();
  };

  return (
    <main className="services-page w-full">
      <section className="services-hero relative isolate -mt-[80px] overflow-hidden bg-[#1F5E37] px-3 pt-[96px] pb-4 text-center sm:px-5 md:-mt-[88px] md:pt-[112px] md:pb-6" aria-labelledby="services-title">
        <img
          className="pointer-events-none absolute inset-0 size-full scale-105 object-cover object-center blur-[2px]"
          src={clinicSign}
          alt=""
          aria-hidden="true"
        />
        <span className="pointer-events-none absolute inset-0 bg-[#1F5E37]/75 backdrop-blur-[2px]" aria-hidden="true" />
        <div className="relative z-10 mx-auto w-full">
          <small className="text-[11px] font-medium text-white/80 md:text-[13px]">Our services</small>
          <h1 className="mx-auto my-2 w-full font-serif text-[clamp(24px,6vw,52px)] font-medium leading-[1.1] tracking-[-0.03em] text-white" id="services-title">Services and programs at SPDMC</h1>
          <p className="mx-auto max-w-[620px] text-[13px] leading-[1.6] text-white/85 sm:text-sm md:text-base md:leading-[1.8]">
            Explore our therapies by category, then tap a service to see what it is and what to expect.
          </p>
        </div>
        <nav aria-label="Breadcrumb" className="absolute bottom-3 left-3 z-10 text-[11px] text-white/80 sm:bottom-4 sm:left-5">
          <Link className="transition-colors hover:text-white" to="/">
            Home
          </Link>
          <span className="px-2 text-white/60" aria-hidden="true">
            /
          </span>
          <span className="font-medium text-white" aria-current="page">
            Services
          </span>
        </nav>
      </section>

      <section className="services-catalog w-full bg-[#F1F5F0] px-3 py-5 sm:px-5 md:py-10" aria-label="Services by category">
        <div className="mx-auto w-full">
        <div className="grid gap-2 md:hidden" role="group" aria-label="Service categories">
          {serviceCategories.map((category) => {
            const isExpanded = expandedCategoryId === category.id;
            return (
              <section
                className={`scroll-mt-24 overflow-hidden rounded-2xl border bg-white transition-colors ${isExpanded ? "border-[#9dcaa2]" : "border-[#e1e9e2]"}`}
                key={category.id}
                ref={(node) => {
                  if (node) categoryAccordionRefs.current.set(category.id, node);
                  else categoryAccordionRefs.current.delete(category.id);
                }}
              >
                <h2 className="m-0">
                  <button
                    className={`flex min-h-16 w-full items-center gap-3 px-3 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-spdmc-green ${isExpanded ? "bg-[#EAF4E9] text-[#1d652d]" : "bg-white text-[#21352a]"}`}
                    type="button"
                    id={`mobile-service-category-${category.id}`}
                    aria-expanded={isExpanded}
                    aria-controls={`mobile-service-list-${category.id}`}
                    onClick={() => toggleMobileCategory(category.id)}
                  >
                    <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-white text-[#287539]">
                      {category.image ? (
                        <img className="size-full object-cover" src={category.image} alt="" />
                      ) : (
                        <CategoryIcon name={category.icon} />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block whitespace-normal text-base font-semibold leading-snug">{category.name}</span>
                      <span className="mt-0.5 block text-[13px] leading-tight text-[#526158]">
                        {category.services.length} {category.services.length === 1 ? "service" : "services"}
                      </span>
                    </span>
                    <ChevronIcon className={isExpanded ? "rotate-180" : ""} />
                  </button>
                </h2>

                <div
                  className="px-3"
                  id={`mobile-service-list-${category.id}`}
                  role="group"
                  aria-labelledby={`mobile-service-category-${category.id}`}
                  hidden={!isExpanded}
                >
                  {category.services.map((service) => {
                    const isServiceOpen = selectedService?.service.id === service.id;
                    return (
                      <section
                        className="scroll-mt-24 border-t border-[#e4ebe5] first:border-t-0"
                        key={service.id}
                        ref={(node) => {
                          if (node) mobileServiceRefs.current.set(service.id, node);
                          else mobileServiceRefs.current.delete(service.id);
                        }}
                      >
                        <h3 className="m-0">
                          <button
                            className="flex min-h-11 w-full items-center justify-between gap-3 py-3 text-left text-base leading-snug text-[#21352a] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-spdmc-green"
                            type="button"
                            id={`mobile-service-${service.id}`}
                            aria-expanded={isServiceOpen}
                            aria-controls={`mobile-service-details-${service.id}`}
                            onClick={() => toggleMobileService(category, service)}
                          >
                            <span className="min-w-0 flex-1 whitespace-normal">{service.name}</span>
                            <span className="grid size-11 shrink-0 place-items-center text-xl font-normal text-[#287539]" aria-hidden="true">
                              {isServiceOpen ? "−" : "+"}
                            </span>
                          </button>
                        </h3>
                        {isServiceOpen && (
                          <MobileServiceDetails service={service} />
                        )}
                      </section>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        <div className="hidden w-full grid-cols-1 gap-3 rounded-[24px] bg-white p-3 shadow-[0_8px_24px_rgba(20,60,40,0.08)] sm:gap-4 sm:p-5 md:grid min-[900px]:grid-cols-[300px_minmax(0,1fr)] min-[900px]:gap-8 min-[900px]:p-8">
          <div className="min-w-0">
            <div className="flex flex-col gap-2" role="group" aria-label="Service categories">
              {serviceCategories.map((category, index) => {
                const isSelected = selectedCategoryId === category.id;
                const isExpanded = expandedCategoryId === category.id;
                const tabClasses = [
                "group relative flex min-h-[64px] w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-base transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spdmc-green motion-reduce:transition-none sm:min-h-[72px] sm:px-4 sm:py-3",
                  isSelected
                  ? "bg-[#EAF4E9] text-[#1d652d] before:absolute before:bottom-3 before:left-0 before:top-3 before:w-1 before:rounded-full before:bg-[#287539]"
                  : "bg-transparent text-[#21352a] hover:bg-[#f7faf7]",
                ].join(" ");
                return (
                  <div className="min-w-0" key={category.id}>
                  <button
                    ref={(node) => { categoryTabRefs.current[index] = node; }}
                    className={tabClasses}
                    type="button"
                    id={"service-category-tab-" + category.id}
                    aria-pressed={isSelected}
                    aria-expanded={isExpanded}
                    aria-controls={`service-category-panel-${category.id} service-category-shortcuts-${category.id}`}
                    onClick={() => selectCategory(category.id)}
                    onKeyDown={(event) => handleCategoryKeyDown(event, index)}
                  >
                    <span className={"grid size-10 shrink-0 place-items-center overflow-hidden rounded-full " + (isSelected ? "bg-white text-[#287539]" : "bg-[#E8F3E7] text-[#315b3a]")}>
                      {category.image ? (
                        <img className="size-full object-cover" src={category.image} alt="" />
                      ) : (
                        <CategoryIcon name={category.icon} />
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className={"block whitespace-normal " + (isSelected ? "font-semibold" : "font-medium")}>{category.name}</span>
                      <span className={"mt-0.5 block text-sm " + (isSelected ? "text-[#386b42]" : "text-[#718078]")}>
                        {category.services.length} {category.services.length === 1 ? "service" : "services"}
                      </span>
                    </span>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      className={`size-4 shrink-0 fill-none stroke-current stroke-[1.7] transition-transform [stroke-linecap:round] [stroke-linejoin:round] motion-reduce:transition-none ${isExpanded ? "rotate-180" : ""}`}
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </button>
                  <div
                    className="ml-3 mt-2 rounded-2xl bg-[#f7faf7] p-3"
                    id={`service-category-shortcuts-${category.id}`}
                    role="group"
                    aria-label={`${category.name} services`}
                    hidden={!isExpanded}
                  >
                    <p className="mb-2 mt-0 px-2 text-[13px] font-bold uppercase tracking-[0.1em] text-[#718078]">Services in {category.name}</p>
                    <div className="grid gap-1">
                      {category.services.map((service) => {
                        const isCurrentService = selectedService?.service.id === service.id;
                        return (
                          <button
                            className={`flex min-h-11 items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-base transition-colors hover:bg-[#eaf4e9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spdmc-green motion-reduce:transition-none ${isCurrentService ? "bg-[#eaf4e9] font-semibold text-[#1d652d]" : "text-[#31463a]"}`}
                            type="button"
                            key={service.id}
                            aria-pressed={isCurrentService}
                            onClick={() => openServiceDetails(category, service)}
                          >
                            <span>{service.name}</span>
                            <ArrowIcon />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  </div>
                );
              })}
            </div>

          </div>

          {serviceCategories.map((category) => {
            const isSelected = selectedCategoryId === category.id;
            return (
              <div
                className={"min-w-0 transition-opacity duration-150 ease-out motion-reduce:transition-none min-[900px]:min-h-[560px] " + (categoryPanelVisible ? "opacity-100" : "opacity-0")}
                role="region"
                id={"service-category-panel-" + category.id}
                aria-labelledby={"service-category-tab-" + category.id}
                tabIndex={0}
                hidden={!isSelected}
                key={category.id}
              >
                {isSelected && selectedService ? (
                  <InlineServiceDetail
                    category={selectedService.category}
                    service={selectedService.service}
                    onBack={backToCategory}
                    headingRef={serviceDetailHeadingRef}
                  />
                ) : isSelected ? (
                  <>
                    <header className="mb-5 border-b border-[#e8eee9] pb-5">
                      <h3 className="m-0 font-serif text-[clamp(27px,3vw,32px)] font-medium leading-tight text-[#21352a]">{category.name}</h3>
                      {hasContent(category.summary) && (
                        <p className="mb-0 mt-2 text-base leading-[1.6] text-[#526158]">{category.summary}</p>
                      )}
                    </header>

                    <div className="grid grid-cols-1 gap-4 min-[700px]:grid-cols-2 min-[1200px]:grid-cols-3" role="group" aria-label={`${category.name} service cards`}>
                      {category.services.map((service) => (
                        <button
                          className="group relative flex aspect-[16/10] max-h-[240px] flex-col overflow-hidden rounded-[20px] border border-[#dce7dd] bg-[#20382a] text-left shadow-[0_4px_14px_rgba(20,60,40,0.08)] transition-[transform,box-shadow] duration-[180ms] ease-out hover:-translate-y-[3px] hover:shadow-[0_12px_28px_rgba(20,60,40,0.18)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spdmc-green motion-reduce:transform-none motion-reduce:transition-none min-[700px]:aspect-[4/3] min-[700px]:max-h-none"
                          key={service.id}
                          ref={(node) => {
                            if (node) serviceCardRefs.current.set(service.id, node);
                            else serviceCardRefs.current.delete(service.id);
                          }}
                          type="button"
                          onClick={() => openServiceDetails(category, service)}
                        >
                          <span className={`absolute inset-0 block overflow-hidden ${service.image ? "bg-[#F1F5F0]" : "bg-[#edf4ed]"}`}>
                            {service.image ? (
                              <img className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none" src={service.image} alt="" />
                            ) : (
                              <span className="grid size-full place-items-center bg-[radial-gradient(ellipse_at_center,_rgba(255,255,255,0.8),_transparent_68%)]">
                                <span className="grid size-20 place-items-center rounded-full bg-white/80 text-[#287539] shadow-[0_4px_16px_rgba(20,60,40,0.08)]">
                                  <ServiceIcon name={service.icon} />
                                </span>
                              </span>
                            )}
                          </span>
                          {service.image && <span className="absolute inset-0 bg-gradient-to-t from-[#11291c]/95 via-[#11291c]/45 to-[#11291c]/10" aria-hidden="true" />}
                          <span className={`relative z-10 mt-auto block p-5 sm:p-6 ${service.image ? "text-white" : "text-[#21352a]"}`}>
                            <span className="block font-serif text-[21px] font-medium leading-tight sm:text-[23px]">{service.name}</span>
                            {hasContent(service.short) && (
                              <span className={`mt-2 line-clamp-2 block text-base leading-[1.55] ${service.image ? "text-white/90" : "text-[#526158]"}`}>{service.short}</span>
                            )}
                            <span className={`mt-3 inline-flex items-center gap-2 text-base font-semibold ${service.image ? "" : "text-[#287539]"}`}>
                              Learn more <ArrowIcon />
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </>
                ) : null}
              </div>
            );
          })}
        </div>
        </div>
      </section>
      <aside className="w-full px-3 py-3 sm:px-5 md:py-4" role="note" aria-label="Services image disclaimer">
        <p className="m-0 border-l-2 border-spdmc-green bg-[#f5f9f4] px-4 py-3 text-[13px] leading-[1.6] text-[#526158]">
          <strong className="font-semibold text-[#1F5E37]">Image disclaimer:</strong>{" "}
          Some images displayed on our <strong>Services pages</strong> are sourced from free-to-use platforms such as Pexels and may include AI-generated visuals for illustrative purposes. Thank you for your understanding.
        </p>
      </aside>
      <section
        className="clinic-programs services-programs w-full bg-[#f8fbf7] px-3 py-7 sm:px-5 md:py-12"
        aria-labelledby="program-title"
      >
        <div className="mx-auto grid w-full grid-cols-1 items-stretch gap-5 lg:grid-cols-2 lg:gap-10">
          <header className="flex flex-col items-start justify-center text-left">
            <small className="text-[13px] font-bold tracking-[0.12em] text-spdmc-green">SPDMC programs</small>
            <h2 className="my-2.5 font-serif text-[clamp(30px,4vw,44px)] font-medium leading-[1.15] text-[#21352a]" id="program-title">
              Wholistic, Alternative &amp; Natural Healing
            </h2>
            <p className="w-full max-w-[420px] self-start text-left leading-[1.7] text-[#6e7a72]">
              We work with the body, not against it &mdash; the natural way.
            </p>
            <ul className="mt-4 flex w-full flex-wrap justify-start gap-2 p-0 [list-style:none]" aria-label="Program highlights">
              {programHighlights.map((highlight) => (
                <li key={highlight.label}>
                  <Link
                    className="inline-flex min-h-11 items-center rounded-full bg-white px-3.5 py-2 text-[13px] font-semibold text-[#315b3a] transition-colors hover:bg-[#eaf4e9] hover:text-[#1f5e37] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spdmc-green motion-reduce:transition-none"
                    to={highlight.to}
                  >
                    {highlight.label}
                  </Link>
                </li>
              ))}
            </ul>
            {hasContent(programIntro) && (
              <p className="mb-0 mt-4 max-w-xl text-base leading-[1.65] text-[#526158]">{programIntro}</p>
            )}
            {programImage && <img className="mx-auto mt-5 aspect-[16/9] w-full max-w-xl rounded-2xl object-cover" src={programImage} alt="" />}
          </header>

          <div className="rounded-[20px] bg-white p-5 shadow-[0_8px_24px_rgba(20,60,40,0.08)] sm:p-6">
            <h3 className="m-0 font-serif text-[23px] font-medium leading-tight text-spdmc-dark">Conditions our patients commonly ask about</h3>
            <p className="my-2 leading-[1.7] text-[#6e7a72]">
              The clinic welcomes conversations with people who have concerns
              such as:
            </p>
            <ul className="grid list-inside list-disc grid-cols-1 gap-x-4 gap-y-2 pl-0 text-base text-[#3e5142] sm:grid-cols-2">
              {healthConcerns.slice(0, 6).map((concern) => (
                <li key={concern}>{concern}</li>
              ))}
            </ul>
            <div
              className={`grid overflow-hidden transition-[grid-template-rows] duration-150 ease-out motion-reduce:transition-none ${showAllConcerns ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
              id="additional-concerns"
              aria-hidden={!showAllConcerns}
            >
              <ul className="m-0 grid min-h-0 list-inside list-disc grid-cols-1 gap-x-4 gap-y-2 overflow-hidden pl-0 text-base text-[#3e5142] sm:grid-cols-2">
                {healthConcerns.slice(6).map((concern) => (
                  <li key={concern}>{concern}</li>
                ))}
              </ul>
            </div>
            <button
              className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg px-0 text-base font-semibold text-[#287539] transition-colors hover:text-[#1f5e37] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spdmc-green motion-reduce:transition-none"
              type="button"
              aria-expanded={showAllConcerns}
              aria-controls="additional-concerns"
              onClick={() => setShowAllConcerns((shown) => !shown)}
            >
              {showAllConcerns ? "Show fewer concerns" : "See all concerns"}
              <svg aria-hidden="true" viewBox="0 0 24 24" className={`size-4 fill-none stroke-current stroke-[1.8] transition-transform duration-150 [stroke-linecap:round] [stroke-linejoin:round] motion-reduce:transition-none ${showAllConcerns ? "rotate-180" : ""}`}>
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
            <p className="mt-5 border-l-4 border-spdmc-green bg-[#eaf4e9] p-4 text-base leading-[1.6] text-[#405443]">
              This list is for discussion with Samuel P. Dizon Medical Clinic (SPDMC). Our services support, and do not replace, care from your physician. Contact SPDMC to ask which services may be appropriate for you.
            </p>
          </div>
        </div>
      </section>

      <ContactCallout />
    </main>
  );
}
