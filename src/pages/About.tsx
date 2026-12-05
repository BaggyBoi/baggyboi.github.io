import SkillTree from "../components/about/SkillTree";
import { portfolioData, themeCopy } from "../data/portfolioData";
import { useThemeJar } from "../context/ThemeJarContext";

export default function About() {
  const { about } = portfolioData;
  const { themeCopyKey } = useThemeJar();

  return (
    <div className="page about-page">
      <header className="page-heading">
        <p className="eyebrow">A few notes about me</p>
        <h1>{themeCopy[themeCopyKey].aboutHeading}</h1>
        <p>
          The person behind the projects — and a work-in-progress map of what
          I'm learning.
        </p>
      </header>

      <section className="about-intro content-card">
        <span className="about-spark" aria-hidden="true">
          ✳
        </span>
        <div>
          <p className="eyebrow">Background</p>
          <h2>Start with the real story.</h2>
          <p>{about.background}</p>
        </div>
      </section>

      <div className="about-details">
        <section className="detail-column">
          <p className="eyebrow">01 · Coursework</p>
          <h2>Things I'm studying</h2>
          <ul className="detail-list">
            {about.coursework.map((item) => (
              <li key={item.title}>
                <span className="list-dot" aria-hidden="true" />
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
        <section className="detail-column">
          <p className="eyebrow">02 · Activities</p>
          <h2>Outside the syllabus</h2>
          <ul className="detail-list">
            {about.activities.map((item) => (
              <li key={item.title}>
                <span className="list-dot list-dot-coral" aria-hidden="true" />
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <SkillTree />
    </div>
  );
}
