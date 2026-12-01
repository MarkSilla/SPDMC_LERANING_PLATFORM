import useClinicStatus from "../../hooks/useClinicStatus";

export default function ClinicStatusBar() {
  const { open } = useClinicStatus();
  return (
    <div className="clinic-status-bar">
      <span>Integrative Medicine &amp; Wellness Center</span>
      <span className={open ? "open" : "closed"}>
        <i />
        {open ? "Open now" : "Closed"}
      </span>
    </div>
  );
}
