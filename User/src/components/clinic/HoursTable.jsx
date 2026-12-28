import { clinicHours } from "../../data/clinic";
import useClinicStatus from "../../hooks/useClinicStatus";
export default function HoursTable({ variant = "card", icon = null }) {
  const { row } = useClinicStatus();
  const plain = variant === "plain";
  return (
    <section className={plain ? "w-full bg-transparent p-0" : "rounded-xl border border-[#e8eee9] bg-white p-6"}>
      <h2 className="mb-4 mt-0 flex items-center gap-3 font-serif text-[25px] font-medium text-[#21352a]">
        {icon}
        <span>Clinic hours</span>
      </h2>
      <table className="w-full border-collapse">
        <tbody>
          {clinicHours.map((x) => (
            <tr
              key={x.label}
              className={plain ? (row === x ? "font-semibold text-spdmc-dark" : "text-[#21352a]") : row === x ? "bg-[#e8f6e9] text-spdmc-dark" : ""}
            >
              <td className={plain ? "border-b border-[#d5dfd6] px-0 py-[11px] text-[13px] sm:px-1" : "border-b border-[#e8eee9] px-2 py-[11px] text-[13px]"}>
                {x.label}
                {x.location && <small className={plain ? "mt-1 block text-[13px] font-normal text-[#6e7a72]" : "mt-1 block text-[11px] text-[#6e7a72]"}>{x.location}</small>}
              </td>
              <td className={plain ? "whitespace-nowrap border-b border-[#d5dfd6] px-0 py-[11px] text-right text-[13px] sm:px-1" : "whitespace-nowrap border-b border-[#e8eee9] px-2 py-[11px] text-right text-[13px]"}>{x.time}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
