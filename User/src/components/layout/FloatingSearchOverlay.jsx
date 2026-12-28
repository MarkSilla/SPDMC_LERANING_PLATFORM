import { useState } from "react";
import SearchField from "./SearchField";

function SearchIcon() {
  return (
    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white text-[#1F5E37] md:size-8" aria-hidden="true">
      <svg
        className="size-4 fill-none stroke-current stroke-[1.8] [stroke-linecap:round]"
        viewBox="0 0 24 24"
      >
        <circle cx="10.8" cy="10.8" r="6.8" />
        <path d="m16 16 4.5 4.5" />
      </svg>
    </span>
  );
}

export default function FloatingSearchOverlay({
  value,
  onChange,
  placeholder,
  ariaLabel,
}) {
  const [mobileExpanded, setMobileExpanded] = useState(false);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-[var(--spdmc-nav-offset,0px)] z-40 flex justify-center px-3 py-2">
      <div className="floating-search-enter pointer-events-auto w-fit md:w-full md:max-w-[440px]">
        <div className="hidden w-full max-w-[440px] md:block">
          <SearchField
            ariaLabel={ariaLabel}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
          />
        </div>
        <div className="md:hidden">
          {mobileExpanded ? (
            <div className="floating-search-expand w-[min(340px,calc(100vw-24px))]">
              <SearchField
                ariaLabel={ariaLabel}
                placeholder={placeholder}
                value={value}
                autoFocus
                onChange={onChange}
                onClose={() => setMobileExpanded(false)}
              />
            </div>
          ) : (
            <button
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#1F5E37] bg-[#1F5E37] py-1 pl-1 pr-3 text-[13px] font-semibold text-white shadow-[0_4px_12px_rgba(20,60,40,0.16)] transition-colors hover:bg-[#176b28] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spdmc-green"
              type="button"
              aria-label="Open search"
              onClick={() => setMobileExpanded(true)}
            >
              <SearchIcon />
              <span>Search</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
