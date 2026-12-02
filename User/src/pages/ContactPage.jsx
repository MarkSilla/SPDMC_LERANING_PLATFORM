import { useState } from "react";
import { clinic } from "../data/clinic";
import { api } from "../api/client";
import HoursTable from "../components/clinic/HoursTable";
import mainBuilding from "../assets/Main_Building.jpg";

export default function ContactPage() {
  const [message, setMessage] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    try {
      await api.post(
        "/messages",
        Object.fromEntries(new FormData(event.currentTarget)),
      );
      setMessage("Thanks. Your message was sent.");
      event.currentTarget.reset();
    } catch {
      setMessage("We could not send your message. Please call the clinic.");
    }
  };

  return (
    <main className="page contact contact-page">
      <section className="contact-hero">
        <div className="contact-intro">
          <small>CONTACT SPDMC</small>
          <h1>Get in touch with our clinic.</h1>
          <p className="contact-lead">
            Our team is here to help with clinic visits, hours, and general
            questions. Reach out or find us in Olongapo City.
          </p>

          <div className="contact-info-list">
            <a href="tel:09914206287">
              <span>Call the clinic</span>
              <strong>{clinic.phone}</strong>
            </a>
            <a href={`mailto:${clinic.email}`}>
              <span>Email</span>
              <strong>{clinic.email}</strong>
            </a>
            <div className="contact-address">
              <span>Visit</span>
              <strong>{clinic.address}</strong>
            </div>
          </div>

          <a
            className="button contact-directions"
            target="_blank"
            rel="noreferrer"
            href={`https://www.google.com/maps/dir/?api=1&destination=${clinic.coordinates}`}
          >
            Get directions <span aria-hidden="true">&rarr;</span>
          </a>
        </div>

      </section>

      <section className="contact-map-section">
        <div className="contact-map-heading">
          <div>
            <small>FIND SPDMC</small>
            <h2>Visit us in Olongapo City.</h2>
          </div>
          <a
            className="contact-map-link"
            href={`https://www.google.com/maps/dir/?api=1&destination=${clinic.coordinates}`}
            target="_blank"
            rel="noreferrer"
          >
            Open directions <span aria-hidden="true">â†’</span>
          </a>
        </div>
        <div className="contact-map-grid">
          <iframe
            title="Map showing the SPDMC clinic location"
            loading="lazy"
            src={`https://www.google.com/maps?q=${clinic.coordinates}&output=embed`}
            referrerPolicy="no-referrer-when-downgrade"
          />
          <img
            src={mainBuilding}
            alt="Main building containing the SPDMC clinic"
            loading="lazy"
          />
        </div>
      </section>

      <section className="contact-details-grid" aria-label="Clinic information">
        <div className="contact-hours-panel">
          <HoursTable />
        </div>

        <form className="contact-form" onSubmit={submit}>
          <div className="contact-form-heading">
            <small>WE'RE HERE TO HELP</small>
            <h2>Send a message</h2>
            <p>Leave a note and the clinic team will get back to you.</p>
          </div>
          <label>
            Name
            <input required name="name" maxLength="100" autoComplete="name" />
          </label>
          <label>
            Email
            <input
              required
              type="email"
              name="email"
              maxLength="254"
              autoComplete="email"
            />
          </label>
          <label>
            Message
            <textarea required name="message" maxLength="2000" rows="5" />
          </label>
          <button className="button" type="submit">
            Send message
          </button>
          {message && (
            <p className="contact-form-status" role="status">
              {message}
            </p>
          )}
        </form>
      </section>

      
    </main>
  );
}
