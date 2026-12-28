import { Link } from "react-router-dom";

export default function BrowseMoreCard({ to, title, description }) {
  return (
    <Link
      to={to}
      className="group flex min-h-[320px] flex-col items-center justify-center gap-3 rounded-[13px] border border-[#dce7dd] bg-[#f5f9f4] p-6 text-center text-[#21352a] transition-colors hover:bg-[#edf8ee]"
    >
      <span className="grid size-12 place-items-center rounded-full bg-[#e8f6e9] text-spdmc-dark">
        <svg
          className="size-5 transition-transform group-hover:translate-x-1"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 12h14m-6-6 6 6-6 6" />
        </svg>
      </span>
      <strong className="text-base font-semibold">{title}</strong>
      <span className="max-w-56 text-sm leading-relaxed text-[#6e7a72]">
        {description}
      </span>
    </Link>
  );
}
