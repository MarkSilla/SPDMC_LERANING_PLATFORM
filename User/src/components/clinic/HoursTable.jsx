import { clinicHours } from "../../data/clinic";
import useClinicStatus from "../../hooks/useClinicStatus";
export default function HoursTable() {
  const { row } = useClinicStatus();
  return (
    <section className="hours">
      <h2>Clinic hours</h2>
      <table>
        <tbody>
          {clinicHours.map((x) => (
            <tr key={x.label} className={row === x ? "today" : ""}>
              <td>
                {x.label}
                {x.location && <small>{x.location}</small>}
              </td>
              <td>{x.time}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>Thursday and Friday consultations are at our Quezon City location.</p>
    </section>
  );
}
