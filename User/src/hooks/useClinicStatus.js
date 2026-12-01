import { useEffect, useState } from "react";
import { clinicHours } from "../data/clinic";
export default function useClinicStatus() {
  const [status, setStatus] = useState({ row: null, open: false });
  useEffect(() => {
    const update = () => {
      const parts = new Intl.DateTimeFormat("en-PH", {
        timeZone: "Asia/Manila",
        weekday: "long",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }).formatToParts(new Date());
      const p = Object.fromEntries(parts.map((x) => [x.type, x.value]));
      const day = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ].indexOf(p.weekday);
      const row = clinicHours.find((x) => x.days.includes(day));
      const time = Number(p.hour) + Number(p.minute) / 60;
      setStatus({
        row,
        open: Boolean(row?.open && time >= row.open[0] && time < row.open[1]),
      });
    };
    update();
    const timer = setInterval(update, 30000);
    return () => clearInterval(timer);
  }, []);
  return status;
}
