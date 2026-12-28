export default function SearchField({
  value,
  onChange,
  placeholder,
  ariaLabel,
  tabIndex = 0,
  hidden = false,
  autoFocus = false,
  onClose,
}) {
  return (
    <div
      className={`relative w-full max-w-[440px] max-[640px]:mx-auto max-[640px]:max-w-[340px] ${hidden ? "invisible pointer-events-none" : ""}`}
      aria-hidden={hidden || undefined}
    >
      <span className="pointer-events-none absolute left-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full bg-[#1F5E37] text-white md:size-8">
        <svg
          className="size-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <circle cx="10.8" cy="10.8" r="6.8" />
          <path d="m16 16 4.5 4.5" />
        </svg>
      </span>
      <input
        className={`min-h-11 w-full rounded-full border border-[#1F5E37] bg-white py-2 pl-10 text-base md:min-h-12 md:py-3 md:pl-12 ${onClose ? "pr-12" : "pr-3"} shadow-[0_4px_12px_rgba(20,60,40,0.12)] focus:border-spdmc-green focus:outline-2 focus:outline-[#22a12e]/25`}
        aria-label={ariaLabel}
        tabIndex={tabIndex}
        autoFocus={autoFocus}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
      />
      {onClose && (
        <button
          className="absolute right-1 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full text-[#405146] transition-colors hover:bg-[#eaf4e9] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-spdmc-green md:size-10"
          type="button"
          aria-label="Close search"
          onClick={onClose}
        >
          <svg
            className="size-4 fill-none stroke-current stroke-[1.8] [stroke-linecap:round]"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>
      )}
    </div>
  );
}
