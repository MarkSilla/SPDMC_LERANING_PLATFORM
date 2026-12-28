import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import Brand from "../brand/Brand";
import NavIcon from "./NavIcon";
import { serviceCategories } from "../../data/serviceCatalog";

function ChevronIcon({ className = "" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`size-4 fill-none stroke-current stroke-[1.8] transition-transform duration-150 [stroke-linecap:round] [stroke-linejoin:round] motion-reduce:transition-none ${className}`}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function CategoryIcon({ name }) {
  const paths = {
    droplet: <path d="M12 3.5S6.5 10 6.5 14a5.5 5.5 0 0 0 11 0c0-4-5.5-10.5-5.5-10.5Z" />,
    sparkles: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" /><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" /></>,
    activity: <path d="M3 12h4l3-8 4 16 3-8h4" />,
    wind: <><path d="M3 8h12a3 3 0 1 0-3-3" /><path d="M2 12h17a3 3 0 1 1-3 3" /><path d="M4 16h7a3 3 0 1 1-3 3" /></>,
  };

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0 fill-none stroke-current stroke-[1.6] [stroke-linecap:round] [stroke-linejoin:round]">
      {paths[name] || paths.activity}
    </svg>
  );
}

function NavAnchor({ to, label, icon, onClick, end = false, contact = false, mobile = false, darkSurface = false }) {
  const useLightText = mobile || darkSurface;
  const base = mobile
    ? "flex min-h-12 w-full items-center gap-3 rounded-xl px-3 py-3 text-base transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    : "relative flex h-10 shrink-0 items-center gap-1.5 rounded-full px-1.5 text-[13px] font-medium whitespace-nowrap transition-colors after:absolute after:bottom-0.5 after:left-1.5 after:right-1.5 after:h-0.5 after:origin-center after:scale-x-0 after:rounded-full after:transition-transform after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:after:transition-none min-[1100px]:gap-1.5 min-[1100px]:px-2 min-[1100px]:after:left-2 min-[1100px]:after:right-2";

  if (contact) {
    return (
      <NavLink
        to={to}
        onClick={onClick}
        className={({ isActive }) => `${mobile ? "flex min-h-12 w-full" : "ml-1 flex h-10 shrink-0"} items-center justify-center gap-2 rounded-full border border-transparent px-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 motion-reduce:transition-none min-[1100px]:px-4 ${mobile || darkSurface ? "bg-white text-[#163c23] hover:bg-[#eaf4e9] focus-visible:outline-white" : "bg-[#1F5E37] text-white hover:bg-[#176b28] focus-visible:outline-spdmc-green"} ${isActive ? (mobile || darkSurface ? "ring-2 ring-white/50" : "ring-2 ring-[#1F5E37]/25") : ""}`}
      >
        <NavIcon name="contact" />
        <span>{label}</span>
      </NavLink>
    );
  }

  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      className={({ isActive }) => `${base} ${mobile ? `text-white/90 hover:bg-white/10 focus-visible:outline-white ${isActive ? "bg-white/[0.12] font-semibold text-white" : ""}` : darkSurface ? `text-white/90 after:bg-[#a6e2ab] hover:bg-white/10 hover:text-white focus-visible:outline-white ${isActive ? "text-white after:scale-x-100" : ""}` : `text-[#405146] after:bg-[#287539] hover:bg-[#f1f6f1] hover:text-[#163c23] focus-visible:outline-spdmc-green ${isActive ? "text-[#163c23] after:scale-x-100" : ""}`}`}
    >
      <NavIcon name={icon} />
      <span>{label}</span>
    </NavLink>
  );
}

function focusWithArrow(event, selector) {
  const direction = {
    ArrowDown: 1,
    ArrowRight: 1,
    ArrowUp: -1,
    ArrowLeft: -1,
  }[event.key];
  if (!direction && event.key !== "Home" && event.key !== "End") return;

  const links = [...event.currentTarget.querySelectorAll(selector)].filter((link) => !link.closest("[hidden]"));
  if (!links.length) return;
  event.preventDefault();
  const currentIndex = links.indexOf(document.activeElement);
  const nextIndex = event.key === "Home"
    ? 0
    : event.key === "End"
      ? links.length - 1
      : currentIndex < 0
        ? 0
        : (currentIndex + direction + links.length) % links.length;
  links[nextIndex].focus();
}

export default function PrimaryNavigation() {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [mobileExpandedServiceCategory, setMobileExpandedServiceCategory] = useState(null);
  const [mobileResourcesOpen, setMobileResourcesOpen] = useState(false);
  const [desktopMenu, setDesktopMenu] = useState(null);
  const [isScrolled, setIsScrolled] = useState(() => window.scrollY > 40);
  const [navVisible, setNavVisible] = useState(true);
  const keyboardNavigationRef = useRef(false);
  const headerRef = useRef(null);
  const navRootRef = useRef(null);
  const mobileToggleRef = useRef(null);
  const mobileCloseRef = useRef(null);
  const servicesChevronRef = useRef(null);
  const resourcesChevronRef = useRef(null);
  const openTimerRef = useRef(null);
  const closeTimerRef = useRef(null);

  const clearMenuTimers = () => {
    window.clearTimeout(openTimerRef.current);
    window.clearTimeout(closeTimerRef.current);
  };

  const scheduleOpen = (menu) => {
    window.clearTimeout(closeTimerRef.current);
    window.clearTimeout(openTimerRef.current);
    openTimerRef.current = window.setTimeout(() => setDesktopMenu(menu), 150);
  };

  const scheduleClose = (menu) => {
    window.clearTimeout(openTimerRef.current);
    window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setDesktopMenu((current) => current === menu ? null : current);
    }, 200);
  };

  const toggleDesktopMenu = (menu) => {
    clearMenuTimers();
    setDesktopMenu((current) => current === menu ? null : menu);
  };

  const closeAllMenus = () => {
    clearMenuTimers();
    setDesktopMenu(null);
    setMobileMenuOpen(false);
  };

  useEffect(() => {
    let previousScrollY = window.scrollY;
    const updateScrollState = () => {
      const currentScrollY = window.scrollY;
      setIsScrolled(currentScrollY > 40);

      if (
        mobileMenuOpen ||
        desktopMenu ||
        currentScrollY <= 40 ||
        (keyboardNavigationRef.current &&
          navRootRef.current?.contains(document.activeElement))
      ) {
        setNavVisible(true);
      } else if (currentScrollY > previousScrollY + 2) {
        setNavVisible(false);
      } else if (currentScrollY < previousScrollY - 2) {
        setNavVisible(true);
      }

      previousScrollY = currentScrollY;
    };
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, [desktopMenu, mobileMenuOpen]);

  useLayoutEffect(() => {
    const header = headerRef.current;
    if (!header) return undefined;

    const updateStickyOffset = () => {
      const offset = navVisible ? `${header.offsetHeight}px` : "0px";
      document.documentElement.style.setProperty("--spdmc-nav-offset", offset);
    };
    updateStickyOffset();
    const resizeObserver = new ResizeObserver(updateStickyOffset);
    resizeObserver.observe(header);
    return () => {
      resizeObserver.disconnect();
      document.documentElement.style.removeProperty("--spdmc-nav-offset");
    };
  }, [navVisible]);

  useEffect(() => {
    const markKeyboardInput = () => {
      keyboardNavigationRef.current = true;
    };
    const markPointerInput = () => {
      keyboardNavigationRef.current = false;
    };

    document.addEventListener("keydown", markKeyboardInput, true);
    document.addEventListener("pointerdown", markPointerInput, true);
    document.addEventListener("wheel", markPointerInput, { passive: true });
    document.addEventListener("touchstart", markPointerInput, { passive: true });
    return () => {
      document.removeEventListener("keydown", markKeyboardInput, true);
      document.removeEventListener("pointerdown", markPointerInput, true);
      document.removeEventListener("wheel", markPointerInput);
      document.removeEventListener("touchstart", markPointerInput);
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (mobileMenuOpen) mobileCloseRef.current?.focus();
  }, [mobileMenuOpen]);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key !== "Escape") return;
      if (mobileMenuOpen) {
        closeAllMenus();
        window.requestAnimationFrame(() => mobileToggleRef.current?.focus());
      } else if (desktopMenu) {
        const focusTarget = desktopMenu === "services" ? servicesChevronRef : resourcesChevronRef;
        closeAllMenus();
        focusTarget.current?.focus();
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [desktopMenu, mobileMenuOpen]);

  useEffect(() => {
    const handleOutsidePointer = (event) => {
      if (desktopMenu && !navRootRef.current?.contains(event.target)) {
        clearMenuTimers();
        setDesktopMenu(null);
      }
    };
    document.addEventListener("pointerdown", handleOutsidePointer);
    return () => document.removeEventListener("pointerdown", handleOutsidePointer);
  }, [desktopMenu]);

  useEffect(() => {
    const handleResize = () => {
      if (window.matchMedia("(min-width: 900px)").matches) {
        setMobileMenuOpen(false);
        setMobileServicesOpen(false);
        setMobileExpandedServiceCategory(null);
        setMobileResourcesOpen(false);
      } else {
        setDesktopMenu(null);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => () => clearMenuTimers(), []);

  const resourceActive = location.pathname === "/videos" || location.pathname === "/health-awareness";
  const panelMotion = (open) => `absolute z-[60] origin-top rounded-[20px] bg-white text-[#21352a] shadow-[0_12px_32px_rgba(15,50,30,0.18)] transition-[opacity,transform,visibility] duration-150 ease-out motion-reduce:transform-none motion-reduce:transition-none ${open ? "pointer-events-auto visible translate-y-0 opacity-100" : "pointer-events-none invisible translate-y-2 opacity-0"}`;
  const closeMobileOnClick = () => {
    setMobileMenuOpen(false);
    setMobileServicesOpen(false);
    setMobileExpandedServiceCategory(null);
    setMobileResourcesOpen(false);
    window.requestAnimationFrame(() => mobileToggleRef.current?.focus());
  };

  return (
    <header
      ref={headerRef}
      className={`pointer-events-none sticky top-0 z-50 w-full bg-transparent px-1.5 py-2 transition-transform duration-200 ease-out sm:px-2 motion-reduce:transition-none ${navVisible ? "translate-y-0" : "-translate-y-full"}`}
      onFocusCapture={() => setNavVisible(true)}
    >
      <div
        ref={navRootRef}
        className={`nav-pill relative mx-auto flex w-full max-w-[1160px] items-center justify-between rounded-full px-3 text-sm transition-[background-color,min-height,padding,box-shadow,color] duration-200 motion-reduce:transition-none min-[900px]:px-5 ${isScrolled ? "min-h-[64px] md:min-h-[72px] bg-[#163c23] py-2 text-white shadow-[0_5px_18px_rgba(6,20,10,0.22)] min-[900px]:min-h-[60px] min-[900px]:py-1" : "min-h-[64px] md:min-h-[72px] bg-white py-2 text-[#21352a] shadow-[0_3px_12px_rgba(6,20,10,0.16)] min-[900px]:min-h-[68px]"}`}
      >
        <Brand
          className="pointer-events-auto max-[899px]:absolute max-[899px]:left-1/2 max-[899px]:top-1/2 max-[899px]:-translate-x-1/2 max-[899px]:-translate-y-1/2 max-[899px]:gap-1.5 min-[900px]:gap-2.5"
          light={isScrolled}
          compactMobile
          shortMobile
        />

        <button
          ref={mobileToggleRef}
          className={`pointer-events-auto absolute right-2 top-1/2 z-[55] flex size-11 -translate-y-1/2 flex-col items-center justify-center gap-1 rounded-[11px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none min-[900px]:hidden ${isScrolled ? "focus-visible:outline-white" : "focus-visible:outline-spdmc-green"} ${mobileMenuOpen ? "invisible opacity-0" : "visible opacity-100"}`}
          type="button"
          aria-label="Open navigation menu"
          aria-expanded={mobileMenuOpen}
          aria-controls="primary-navigation"
          onClick={() => {
            clearMenuTimers();
            setDesktopMenu(null);
            setMobileMenuOpen(true);
          }}
        >
          <span className={`h-0.5 w-[18px] rounded ${isScrolled ? "bg-white" : "bg-[#163c23]"}`} />
          <span className={`h-0.5 w-[18px] rounded ${isScrolled ? "bg-white" : "bg-[#163c23]"}`} />
          <span className={`h-0.5 w-[18px] rounded ${isScrolled ? "bg-white" : "bg-[#163c23]"}`} />
        </button>

        <nav className="pointer-events-auto ml-auto hidden items-center gap-0 min-[900px]:flex min-[1100px]:gap-1" aria-label="Main navigation">
          <NavAnchor to="/" label="Home" icon="home" end darkSurface={isScrolled} onClick={closeAllMenus} />

          <div
            className="relative flex items-center"
            onMouseEnter={() => scheduleOpen("services")}
            onMouseLeave={() => scheduleClose("services")}
          >
            <NavAnchor to="/services" label="Services" icon="services" darkSurface={isScrolled} onClick={closeAllMenus} />
            <button
              ref={servicesChevronRef}
              className={`grid size-7 shrink-0 place-items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 motion-reduce:transition-none min-[1100px]:size-8 ${isScrolled ? "text-white/85 hover:bg-white/10 hover:text-white focus-visible:outline-white" : "text-[#405146] hover:bg-[#f1f6f1] hover:text-[#163c23] focus-visible:outline-spdmc-green"}`}
              type="button"
              aria-label="Toggle services menu"
              aria-haspopup="true"
              aria-expanded={desktopMenu === "services"}
              aria-controls="services-mega-menu"
              onClick={() => toggleDesktopMenu("services")}
              onKeyDown={(event) => {
                if (event.key !== "ArrowDown") return;
                event.preventDefault();
                clearMenuTimers();
                setDesktopMenu("services");
                window.requestAnimationFrame(() => document.querySelector('#services-mega-menu a[role="menuitem"]')?.focus());
              }}
            >
              <ChevronIcon className={desktopMenu === "services" ? "rotate-180" : ""} />
            </button>
          </div>

          <NavAnchor to="/about" label="About" icon="about" darkSurface={isScrolled} onClick={closeAllMenus} />

          <div
            className="relative"
            onMouseEnter={() => scheduleOpen("resources")}
            onMouseLeave={() => scheduleClose("resources")}
          >
            <button
              ref={resourcesChevronRef}
              className={`relative flex h-10 items-center gap-1 rounded-full px-1.5 text-[13px] font-medium transition-colors after:absolute after:bottom-0.5 after:left-1.5 after:right-1.5 after:h-0.5 after:origin-center after:scale-x-0 after:rounded-full after:transition-transform after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:after:transition-none min-[1100px]:gap-1.5 min-[1100px]:px-2 min-[1100px]:after:left-2 min-[1100px]:after:right-2 ${isScrolled ? "text-white/90 after:bg-[#a6e2ab] hover:bg-white/10 hover:text-white focus-visible:outline-white" : "text-[#405146] after:bg-[#287539] hover:bg-[#f1f6f1] hover:text-[#163c23] focus-visible:outline-spdmc-green"} ${resourceActive ? `${isScrolled ? "text-white" : "text-[#163c23]"} after:scale-x-100` : ""}`}
              type="button"
              aria-haspopup="true"
              aria-expanded={desktopMenu === "resources"}
              aria-current={resourceActive ? "page" : undefined}
              aria-controls="resources-menu"
              onClick={() => toggleDesktopMenu("resources")}
              onKeyDown={(event) => {
                if (event.key !== "ArrowDown") return;
                event.preventDefault();
                clearMenuTimers();
                setDesktopMenu("resources");
                window.requestAnimationFrame(() => document.querySelector('#resources-menu a[role="menuitem"]')?.focus());
              }}
            >
              <NavIcon name="videos" />
              <span>Resources</span>
              <ChevronIcon className={desktopMenu === "resources" ? "rotate-180" : ""} />
            </button>
            <div
              id="resources-menu"
              className={`${panelMotion(desktopMenu === "resources")} left-1/2 top-[calc(100%+30px)] w-[min(320px,calc(100vw-24px))] -translate-x-1/2 p-3`}
              role="menu"
              aria-labelledby="resources-menu-label"
              aria-hidden={desktopMenu !== "resources"}
              onMouseEnter={() => { window.clearTimeout(closeTimerRef.current); }}
              onMouseLeave={() => scheduleClose("resources")}
              onKeyDown={(event) => focusWithArrow(event, '[role="menuitem"]')}
            >
              <span className="sr-only" id="resources-menu-label">Resources</span>
              <NavLink className="flex min-h-12 items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] text-[#31463a] transition-colors hover:bg-[#eaf4e9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spdmc-green motion-reduce:transition-none" role="menuitem" to="/videos" onClick={closeAllMenus}>
                <NavIcon name="videos" /> Video library
              </NavLink>
              <NavLink className="flex min-h-12 items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] text-[#31463a] transition-colors hover:bg-[#eaf4e9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spdmc-green motion-reduce:transition-none" role="menuitem" to="/health-awareness" onClick={closeAllMenus}>
                <NavIcon name="gallery" /> Health gallery
              </NavLink>
            </div>
          </div>

          <NavAnchor to="/clinic-highlights" label="Clinic highlights" icon="highlights" darkSurface={isScrolled} onClick={closeAllMenus} />
          <NavAnchor to="/contact" label="Contact" icon="contact" contact darkSurface={isScrolled} onClick={closeAllMenus} />
        </nav>

        <div
          id="services-mega-menu"
          className={`${panelMotion(desktopMenu === "services")} left-1/2 top-[calc(100%+20px)] w-[calc(100vw-24px)] max-w-[960px] -translate-x-1/2 p-6`}
          role="menu"
          aria-label="Services"
          aria-hidden={desktopMenu !== "services"}
          onMouseEnter={() => { window.clearTimeout(closeTimerRef.current); }}
          onMouseLeave={() => scheduleClose("services")}
          onKeyDown={(event) => focusWithArrow(event, '[role="menuitem"]')}
        >
          <div className="grid grid-cols-1 gap-x-6 gap-y-7 sm:grid-cols-2 min-[1100px]:grid-cols-4">
            {serviceCategories.map((category) => (
              <section className="min-w-0" key={category.id} role="group" aria-label={category.name}>
                <h2 className="mb-3 mt-0 flex items-center gap-2 font-serif text-[18px] font-medium leading-snug text-[#21352a]">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#eaf4e9] text-[#287539]">
                    <CategoryIcon name={category.icon} />
                  </span>
                  {category.name}
                </h2>
                <ul className="m-0 grid gap-1 p-0 [list-style:none]">
                  {category.services.map((service) => (
                    <li key={service.id}>
                      <Link
                        className="block rounded-lg px-2 py-1.5 text-[15px] leading-snug text-[#405146] transition-colors hover:bg-[#f1f6f1] hover:text-[#1f5e37] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-spdmc-green motion-reduce:transition-none"
                        role="menuitem"
                        to={`/services#service=${encodeURIComponent(service.id)}`}
                        onClick={closeAllMenus}
                      >
                        {service.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          <div className="mt-6 border-t border-[#e7eee8] pt-4">
            <Link className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-[15px] font-semibold text-[#287539] transition-colors hover:bg-[#eaf4e9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spdmc-green motion-reduce:transition-none" role="menuitem" to="/services" onClick={closeAllMenus}>
              View all services <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        <nav
          id="primary-navigation"
          aria-label="Mobile navigation"
          aria-hidden={!mobileMenuOpen}
          className={`pointer-events-auto fixed inset-0 z-[54] flex h-dvh flex-col overflow-y-auto bg-[#163c23] px-5 pt-[max(18px,env(safe-area-inset-top))] pb-[max(24px,env(safe-area-inset-bottom))] text-white transition-[opacity,transform,visibility] duration-150 ease-out motion-reduce:transition-none min-[900px]:hidden ${mobileMenuOpen ? "visible translate-y-0 opacity-100" : "invisible pointer-events-none translate-y-2 opacity-0"}`}
          onKeyDown={(event) => focusWithArrow(event, 'a[href], button:not([disabled])')}
        >
          <div className="mb-5 flex min-h-12 items-center justify-between border-b border-white/15 pb-4">
            <Brand light compactMobile />
            <button ref={mobileCloseRef} className="grid size-11 place-items-center rounded-full text-2xl text-white/90 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white" type="button" aria-label="Close navigation menu" onClick={closeMobileOnClick}>×</button>
          </div>

          <div className="flex flex-col gap-1.5">
            <NavAnchor to="/" label="Home" icon="home" end mobile onClick={closeMobileOnClick} />

            <div>
              <button
                className={`flex min-h-12 w-full items-center justify-between rounded-xl px-3 py-3 text-left text-base text-white/90 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white ${mobileServicesOpen || location.pathname === "/services" ? "bg-white/[0.12] font-semibold text-white" : ""}`}
                type="button"
                aria-expanded={mobileServicesOpen}
                aria-current={location.pathname === "/services" ? "page" : undefined}
                aria-controls="mobile-services-panel"
                onClick={() => setMobileServicesOpen((open) => !open)}
              >
                <span className="flex items-center gap-3"><NavIcon name="services" />Services</span>
                <ChevronIcon className={mobileServicesOpen ? "rotate-180" : ""} />
              </button>
              <div className="ml-3 mt-1 grid gap-1 border-l border-white/20 pl-3" id="mobile-services-panel" hidden={!mobileServicesOpen}>
                <Link
                  className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-semibold text-[#cfe8d2] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"
                  to="/services"
                  onClick={closeMobileOnClick}
                >
                  View all services
                </Link>
                {serviceCategories.map((category) => {
                  const isExpanded = mobileExpandedServiceCategory === category.id;
                  const panelId = `mobile-service-category-${category.id}`;
                  return (
                    <section className="rounded-lg" key={category.id}>
                      <button
                        className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white ${isExpanded ? "bg-white/[0.08] text-white" : "text-white/90"}`}
                        type="button"
                        aria-expanded={isExpanded}
                        aria-controls={panelId}
                        onClick={() => setMobileExpandedServiceCategory(isExpanded ? null : category.id)}
                      >
                        <span>{category.name}</span>
                        <ChevronIcon className={isExpanded ? "rotate-180" : ""} />
                      </button>
                      <ul className="m-0 grid gap-0.5 border-l border-white/15 pl-2" id={panelId} hidden={!isExpanded}>
                        {category.services.map((service) => (
                          <li key={service.id}>
                            <Link
                              className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm text-white/85 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"
                              to={`/services#service=${encodeURIComponent(service.id)}`}
                              onClick={closeMobileOnClick}
                            >
                              {service.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </section>
                  );
                })}
              </div>
            </div>

            <NavAnchor to="/about" label="About" icon="about" mobile onClick={closeMobileOnClick} />

            <div>
              <button className={`flex min-h-12 w-full items-center justify-between rounded-xl px-3 py-3 text-left text-base text-white/90 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white ${resourceActive ? "bg-white/[0.12] font-semibold text-white" : ""}`} type="button" aria-expanded={mobileResourcesOpen} aria-current={resourceActive ? "page" : undefined} aria-controls="mobile-resources-panel" onClick={() => setMobileResourcesOpen((open) => !open)}>
                <span className="flex items-center gap-3"><NavIcon name="videos" /> Resources</span>
                <ChevronIcon className={mobileResourcesOpen ? "rotate-180" : ""} />
              </button>
              <div className="ml-3 mt-1 grid gap-1 border-l border-white/20 pl-3" id="mobile-resources-panel" hidden={!mobileResourcesOpen}>
                <NavAnchor to="/videos" label="Video library" icon="videos" mobile onClick={closeMobileOnClick} />
                <NavAnchor to="/health-awareness" label="Health gallery" icon="gallery" mobile onClick={closeMobileOnClick} />
              </div>
            </div>

            <NavAnchor to="/clinic-highlights" label="Clinic highlights" icon="highlights" mobile onClick={closeMobileOnClick} />
            <NavAnchor to="/contact" label="Contact" icon="contact" contact mobile onClick={closeMobileOnClick} />
          </div>
        </nav>
      </div>
    </header>
  );
}
