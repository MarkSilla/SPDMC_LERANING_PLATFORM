import { Link } from "react-router-dom";
import logo from "../../assets/Short_Logo.png";
import fullLogo from "../../assets/SPDMC_LOGO.png";

export function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 48 48">
        <path d="M24 39V21m0 5c-4-6-8-8-12-8 1 5 5 9 12 10m0-6c4-8 9-11 14-11-1 7-5 12-14 14M17 39h14" />
        <circle cx="24" cy="13" r="3.5" />
      </svg>
    </span>
  );
}

export default function Brand({ variant = "compact" }) {
  const isFooter = variant === "footer";
  return (
    <Link
      to="/"
      className="brand"
      aria-label="SPDMC — Samuel P. Dizon Medical Clinic"
    >
      <img
        className={isFooter ? "brand-full-logo" : "brand-logo"}
        src={isFooter ? fullLogo : logo}
        alt={isFooter ? "SPDMC — Samuel P. Dizon Medical Clinic" : ""}
      />
      {!isFooter && (
        <span className="brand-copy">
          <b>SPDMC</b>
          <small>Samuel P. Dizon Medical Clinic</small>
          <small className="brand-tagline">
            Integrative Medicine &amp; Wellness Center
          </small>
        </span>
      )}
    </Link>
  );
}
