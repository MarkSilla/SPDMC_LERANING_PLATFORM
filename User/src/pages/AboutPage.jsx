import { clinic } from "../data/clinic";
import doctorPortrait from "../assets/Doctor_Portrait.jpg";

const healthConcerns = [
  "Heart disease",
  "Diabetes",
  "High blood pressure",
  "Different types of cancers",
  "Kidney disease",
  "Brain tumors",
  "Lupus",
  "Psoriasis",
  "Liver cirrhosis",
  "Myoma",
  "Infertility",
  "Infections",
];

const services = [
  {
    title: "Hydrotherapies & Detoxification",
    items: [
      "Colon detox or enema",
      "Charcoal therapy",
      "Foot ion detox",
      "Steam bath",
      "Biomat",
    ],
  },
  {
    title: "Scrubs & Wraps",
    items: ["Charcoal", "Coffee", "Salt"],
  },
  {
    title: "Electrotherapies",
    items: [
      "Acupuncture",
      "Acu-TENS",
      "TENS",
      "Pyro-Energen",
      "Bio-Zapper",
      "Nasal laser",
    ],
  },
  {
    title: "Bio-Oxidative Therapy",
    items: ["Hyperbaric Oxygen Therapy (HBOT)"],
  },
];

export default function AboutPage() {
  return (
    <>
      <main className="page about-page">
        <img
          className="doctor-portrait"
          src={doctorPortrait}
          alt="Dr. Samuel P. Dizon"
        />
        <div>
          <small>ABOUT SAMUEL P. DIZON CLINIC (SPDMC)</small>
          <h1>
            Medicine that sees <em>the whole you.</em>
          </h1>
          <p>
            Samuel P. Dizon Medical Clinic is an Integrative Medicine & Wellness
            Center in Olongapo City. Dr. Samuel P. Dizon and the clinic team
            share practical education to support informed conversations about
            wellbeing.
          </p>
          <h2>Care begins with listening.</h2>
          <p>
            Every person and care plan is unique. Our learning library offers a
            welcoming place to explore health topics at your own pace.
          </p>
          <p>{clinic.address}</p>
        </div>
      </main>

      <section className="clinic-programs" aria-labelledby="program-title">
        <div className="clinic-programs-inner clinic-programs-layout">
          <div className="programs-column">
          <header className="program-heading">
            <small>SPDMC PROGRAMS</small>
            <h2 id="program-title">
              Wholistic, Alternative &amp; Natural Healing
            </h2>
            <p>We work with the body, not against it — the natural way.</p>
          </header>

          <div className="concerns-panel">
            <h3>Health concerns to discuss with the clinic</h3>
            <p>
              The clinic welcomes conversations with people who have concerns
              such as:
            </p>
            <ul className="concerns-list">
              {healthConcerns.map((concern) => (
                <li key={concern}>{concern}</li>
              ))}
            </ul>
          </div>

          </div>

          <div className="services-column">
            <div className="services-heading">
              <small>CLINIC SERVICES</small>
              <h3>Services offered</h3>
            </div>
            <div className="services-grid">
            {services.map((service) => (
              <article className="service-card" key={service.title}>
                <h4>{service.title}</h4>
                <ul>
                  {service.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
