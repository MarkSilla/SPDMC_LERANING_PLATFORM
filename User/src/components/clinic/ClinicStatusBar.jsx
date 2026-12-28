import useClinicStatus from "../../hooks/useClinicStatus";

export default function ClinicStatusBar() {
  const { open } = useClinicStatus();
  return (
    <div className="flex min-h-[36px] max-w-full flex-wrap items-center justify-between gap-3 rounded-lg border border-[#e1eee2] bg-[#f5faf5] px-3 py-2 text-xs text-[#55715a] shadow-[0_4px_14px_rgba(34,161,46,0.08)]">
      <span>Integrative Medicine &amp; Wellness Center</span>
      <span className={open ? "text-[#197a2b]" : "text-[#666]"}>
        {open ? "Open now" : "Closed"}
      </span>
    </div>
  );
}
