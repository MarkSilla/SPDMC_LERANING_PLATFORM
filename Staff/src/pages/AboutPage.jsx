import { clinic } from '../data/clinic'
import doctorPortrait from '../assets/Doctor_Hero.jpg'
export default function AboutPage() {
  return (
    <main className="page about-page">
      <img className="doctor-portrait" src={doctorPortrait} alt="Dr. Samuel P. Dizon" />
      <div>
        <small>ABOUT SPDMC</small>
        <h1>
          Medicine that sees <em>the whole you.</em>
        </h1>
        <p>
          Samuel P. Dizon Medical Clinic is an Integrative Medicine & Wellness Center in Olongapo
          City. Dr. Samuel P. Dizon and the clinic team share practical education to support
          informed conversations about wellbeing.
        </p>
        <h2>Care begins with listening.</h2>
        <p>
          Every person and care plan is unique. Our learning library offers a welcoming place to
          explore health topics at your own pace.
        </p>
        <p>{clinic.address}</p>
      </div>
    </main>
  )
}
