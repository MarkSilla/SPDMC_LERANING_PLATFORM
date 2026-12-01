import { Link, NavLink, Outlet } from "react-router-dom";
import Brand from "../brand/Brand";
import { clinic, clinicHours } from "../../data/clinic";
import useClinicStatus from "../../hooks/useClinicStatus";
export default function SiteLayout() {
  return (
    <>
      <header className="header">
        <div className="nav-pill">
          <Brand />
          <nav>
            <NavLink to="/">Home</NavLink>
            <NavLink to="/videos">Video library</NavLink>
            <NavLink to="/about">About</NavLink>
            <Link to="/contact">Contact</Link>
          </nav>
        </div>
      </header>
      <Outlet />
      <footer className="footer">
        <div>
          <Brand variant="footer" />
        </div>
        <div>
          <b>Visit our clinic</b>
          <p>{clinic.address}</p>
          <a href="tel:09914206287">{clinic.phone}</a>
          <br />
          <a href={`mailto:${clinic.email}`}>{clinic.email}</a>
        </div>
        <div>
          <b>Clinic hours</b>
          {clinicHours.map((x) => (
            <p key={x.label}>
              {x.label}: {x.time}
              {x.location && (
                <small>
                  {x.location.includes("Quezon") ? " · Quezon City" : ""}
                </small>
              )}
            </p>
          ))}
        </div>
      </footer>
    </>
  );
}
