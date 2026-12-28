import { Link } from "react-router-dom";
import logo from "../../assets/Short_Logo.png";
import fullLogo from "../../assets/SPDMC_LOGO.png";

export function BrandMark() {
  return (
    <span className="grid size-11 place-items-center rounded-xl bg-spdmc-green" aria-hidden="true">
      <svg className="w-[31px] fill-none stroke-white stroke-[2.4] [stroke-linecap:round] [stroke-linejoin:round]" viewBox="0 0 48 48">
        <path d="M24 39V21m0 5c-4-6-8-8-12-8 1 5 5 9 12 10m0-6c4-8 9-11 14-11-1 7-5 12-14 14M17 39h14" />
        <circle cx="24" cy="13" r="3.5" />
      </svg>
    </span>
  );
}

export default function Brand({ variant = "compact", className = "", light = false, compactMobile = false, shortMobile = false }) {
  const isFooter = variant === "footer";
  const isLight = isFooter || light;
  return (
    <Link
      to="/"
      className={`flex items-center ${compactMobile ? "gap-2 min-[800px]:gap-2.5" : "gap-2.5"} no-underline ${isLight ? "text-white" : "text-spdmc-dark"} ${className}`}
      aria-label="SPDMC — Samuel P. Dizon Medical Clinic"
    >
      <img
        className={isFooter
          ? "block h-auto max-h-[90px] w-[min(240px,100%)] object-contain"
          : shortMobile
            ? "block size-11 shrink-0 rounded-md object-contain min-[900px]:size-12 min-[900px]:rounded-lg"
          : compactMobile
            ? "block size-10 shrink-0 rounded-md object-contain min-[800px]:size-12 min-[800px]:rounded-lg"
            : "block size-12 shrink-0 rounded-lg object-contain"}
        src={isFooter ? fullLogo : logo}
        alt={isFooter ? "SPDMC — Samuel P. Dizon Medical Clinic" : ""}
      />
      {!isFooter && (
        <span className={`flex min-w-0 flex-col leading-[1.1] ${shortMobile ? "gap-0.5 whitespace-nowrap max-[359px]:max-w-[180px] max-[359px]:whitespace-normal" : compactMobile ? "max-[899px]:max-w-[calc(100vw_-_164px)] gap-[2px] whitespace-normal min-[800px]:gap-0.5 min-[900px]:max-w-none" : "gap-0.5 whitespace-nowrap"}`}>
          <b className={`${shortMobile ? "text-[13px] min-[900px]:text-base" : compactMobile ? "text-sm min-[800px]:text-base" : "text-base"} tracking-[0.06em]`}>SPDMC</b>
          <small className={`${shortMobile ? "text-[11px] min-[900px]:text-[12px] leading-[1.05]" : compactMobile ? "text-[12px] leading-[1.05]" : "text-[13px] max-[640px]:hidden"} ${isLight ? "text-[#c8d7ca]" : "text-[#6b786d]"}`}>
            Samuel P. Dizon Medical Clinic
          </small>
          <small className={`${shortMobile ? "text-[10px] min-[900px]:text-[12px] leading-[1.05]" : compactMobile ? "text-[12px] leading-[1.05]" : "text-[13px] max-[640px]:hidden"} tracking-[0.01em] ${isLight ? "text-[#c8d7ca]" : "text-[#6b786d]"}`}>
            Integrative Medicine &amp; Wellness Center
          </small>
        </span>
      )}
    </Link>
  );
}
