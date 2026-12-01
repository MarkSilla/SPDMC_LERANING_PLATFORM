import { useState } from "react";
import { clinic } from "../data/clinic";
import { api } from "../api/client";
import HoursTable from "../components/clinic/HoursTable";
export default function ContactPage() {
  const [msg, setMsg] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post(
        "/messages",
        Object.fromEntries(new FormData(e.currentTarget)),
      );
      setMsg("Thanks. Your message was sent.");
      e.currentTarget.reset();
    } catch {
      setMsg("We could not send that message. Please call the clinic.");
    }
  };
  return (
    <main className="page contact">
      <small>CONTACT SPDMC</small>
      <h1>Get in touch with our clinic.</h1>
      <p>{clinic.address}</p>
      <p>
        <a href="tel:09914206287">{clinic.phone}</a> ·{" "}
        <a href={`mailto:${clinic.email}`}>{clinic.email}</a>
      </p>
      <a
        className="button"
        target="_blank"
        rel="noreferrer"
        href={`https://www.google.com/maps/dir/?api=1&destination=${clinic.coordinates}`}
      >
        Get directions →
      </a>
      <HoursTable />
      <iframe
        title="Clinic map"
        loading="lazy"
        src={`https://www.google.com/maps?q=${clinic.coordinates}&output=embed`}
      />
      <form onSubmit={submit}>
        <h2>Send a message</h2>
        <label>
          Name
          <input required name="name" maxLength="100" />
        </label>
        <label>
          Email
          <input required type="email" name="email" maxLength="254" />
        </label>
        <label>
          Message
          <textarea required name="message" maxLength="2000" />
        </label>
        <button className="button">Send message</button>
        <p>{msg}</p>
      </form>
    </main>
  );
}
