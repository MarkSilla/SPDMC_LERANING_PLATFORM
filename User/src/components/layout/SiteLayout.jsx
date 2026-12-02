import { Link, NavLink, Outlet } from "react-router-dom";
import { useEffect, useState } from "react";
import Brand from "../brand/Brand";
import NavIcon from "./NavIcon";
import { clinic, clinicHours } from "../../data/clinic";
import shortLogo from "../../assets/Short_Logo.png";
export default function SiteLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(() => window.scrollY > 24);
  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    const updateScrollState = () => setIsScrolled(window.scrollY > 24);
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const closeOnEscape = (event) => {
      if (event.key === "Escape") closeMenu();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);
  return (
    <>
      <header className="header">
        <div
          className={`nav-pill${isScrolled ? " is-scrolled" : ""}${menuOpen ? " is-open" : ""}`}
        >
          <Brand />
          <button
            className="nav-menu-toggle"
            type="button"
            aria-label={
              menuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
            <span />
          </button>
          <nav id="primary-navigation" aria-label="Main navigation">
            <div className="nav-drawer-heading">
              <div className="nav-drawer-brand">
                <img src={shortLogo} alt="SPDMC" />
                <span>
                  <b>SPDMC</b>
                  <small>Samuel P. Dizon Medical Clinic</small>
                  <small>Integrative Medicine &amp; Wellness Center</small>
                </span>
              </div>
              <button
                className="nav-drawer-close"
                type="button"
                aria-label="Close navigation menu"
                onClick={closeMenu}
              >
                ×
              </button>
            </div>
            <NavLink to="/" onClick={closeMenu}>
              <NavIcon name="home" />
              <span>Home</span>
            </NavLink>
            <NavLink to="/videos" onClick={closeMenu}>
              <NavIcon name="videos" />
              <span>Video library</span>
            </NavLink>
            <NavLink to="/health-awareness" onClick={closeMenu}>
              <NavIcon name="gallery" />
              <span>Health gallery</span>
            </NavLink>
            <NavLink to="/clinic-highlights" onClick={closeMenu}>
              <NavIcon name="highlights" />
              <span>Clinic highlights</span>
            </NavLink>
            <NavLink to="/about" onClick={closeMenu}>
              <NavIcon name="about" />
              <span>About</span>
            </NavLink>
            <NavLink to="/contact" onClick={closeMenu}>
              <NavIcon name="contact" />
              <span>Contact</span>
            </NavLink>
          </nav>
        </div>
        <button
          className={`nav-backdrop${menuOpen ? " is-visible" : ""}`}
          type="button"
          aria-label="Close navigation menu"
          aria-hidden={!menuOpen}
          tabIndex={menuOpen ? 0 : -1}
          onClick={closeMenu}
        />
      </header>
      <Outlet />
      <footer className="footer">
        <div className="footer-brand-column">
          <Brand variant="footer" />
          <p className="footer-tagline">
            Integrative Medicine &amp; Wellness Center
          </p>
          <a
            className="footer-facebook"
            href="https://www.facebook.com/profile.php?id=61596750200917"
            target="_blank"
            rel="noreferrer"
            aria-label="Visit SPDMC on Facebook"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2v-2c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.3v3.2h2.8V21h3.4Z" />
            </svg>
            <span>Follow SPDMC on Facebook</span>
            <span className="footer-facebook-arrow" aria-hidden="true">
              ↗
            </span>
          </a>
        </div>
        <div className="footer-column">
          <b>Visit the clinic</b>
          <p>{clinic.address}</p>
          <a className="footer-contact-link" href="tel:09914206287">
            {clinic.phone}
          </a>
          <a className="footer-contact-link" href={`mailto:${clinic.email}`}>
            {clinic.email}
          </a>
        </div>
        <div className="footer-column footer-hours-column">
          <b>Clinic hours</b>
          {clinicHours.map((x) => (
            <p key={x.label}>
              {x.label}: {x.time}
              {x.location && x.location.includes("Quezon") && (
                <small className="footer-location-note">
                  Doctor at Quezon City
                </small>
              )}
            </p>
          ))}
        </div>
        <div className="footer-column footer-links-column">
          <b>Explore SPDMC</b>
          <Link to="/videos">Video library</Link>
          <Link to="/health-awareness">Health gallery</Link>
          <Link to="/clinic-highlights">Clinic highlights</Link>
          <Link to="/about">About the clinic</Link>
        </div>
      </footer>
    </>
  );
}
