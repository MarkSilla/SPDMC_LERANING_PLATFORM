import { useLayoutEffect, useRef, useState } from "react";

export default function ExpandableCategoryFilters({
  items,
  value,
  onChange,
  ariaLabel,
}) {
  const [expanded, setExpanded] = useState(false);
  const [canExpand, setCanExpand] = useState(false);
  const optionsRef = useRef(null);

  useLayoutEffect(() => {
    const options = optionsRef.current;
    if (!options) return undefined;

    const measure = () => setCanExpand(options.scrollHeight > 96);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(options);
    return () => observer.disconnect();
  }, [items.length]);

  return (
    <div className="w-full min-w-0 lg:flex-1">
      <div
        className={`flex flex-wrap gap-1.5 overflow-hidden transition-[max-height] duration-200 motion-reduce:transition-none sm:gap-2 ${expanded ? "max-h-[2000px]" : "max-h-[96px]"}`}
        ref={optionsRef}
        role="group"
        aria-label={ariaLabel}
      >
        {items.map((item) => (
          <button
            className={`min-h-11 shrink-0 whitespace-nowrap rounded-full px-3 py-2 text-[13px] transition-colors sm:px-4 sm:text-sm ${value === item.value ? "bg-[#163c23] text-white" : "bg-[#f7f4ee] text-[#405146] hover:bg-[#e9efdf]"}`}
            key={item.value}
            type="button"
            aria-pressed={value === item.value}
            onClick={() => onChange(item.value)}
          >
            {item.label}
          </button>
        ))}
      </div>
      {canExpand && (
        <button
          className="mt-1 grid size-11 place-items-center rounded-full border border-[#bdcfbf] bg-white text-[#1F5E37] transition-colors hover:bg-[#eaf4e9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spdmc-green"
          type="button"
          aria-label={expanded ? "Collapse categories" : "Expand categories"}
          aria-expanded={expanded}
          onClick={() => setExpanded((current) => !current)}
        >
          <svg
            className={`size-4 fill-none stroke-current stroke-[1.8] transition-transform duration-200 [stroke-linecap:round] [stroke-linejoin:round] ${expanded ? "rotate-180" : ""}`}
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      )}
    </div>
  );
}
