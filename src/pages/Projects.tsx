import PythonGameWidget from "../components/projects/PythonGameWidget";
import { portfolioData, themeCopy } from "../data/portfolioData";
import { useThemeJar } from "../context/ThemeJarContext";

export default function Projects() {
  const projects = portfolioData.projects;
  const { currentTheme, themeCopyKey } = useThemeJar();
  const isFantasyTheme = currentTheme === "Fantasy";

  return (
    <div className="page projects-page">
      <header className="page-heading projects-heading">
        <div>
          <p className="eyebrow">
            {isFantasyTheme
              ? "Quest log · active records"
              : "Selected coursework & experiments"}
          </p>
          <h1>{themeCopy[themeCopyKey].projectsHeading}</h1>
        </div>
        <p>
          {isFantasyTheme
            ? "Choose a quest record to inspect the skills, trials, and rewards earned along the way."
            : "A few things built, studied, or shared. The cards marked with notes still need your own details and photos."}
        </p>
      </header>

      <div className="project-grid">
        {projects.map((project) => (
          <article className="project-card" key={project.number}>
            <div className="project-image-wrap">
              <img
                className={`project-image ${project.imageClass ?? ""}`}
                src={project.image}
                alt={project.imageAlt}
              />
              <span className="project-number">{project.number}</span>
            </div>
            <div className="project-card-body">
              {isFantasyTheme && (
                <p className="quest-kicker">
                  QUEST {project.number} · GUILD RECORD
                </p>
              )}
              <div className="project-title-line">
                <h2>{project.title}</h2>
                {project.number === "04" && (
                  <span className="live-tag">PLAYABLE</span>
                )}
              </div>
              <p>{project.description}</p>
              <ul className="tag-list" aria-label="Project technologies">
                {project.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
              {project.note && <p className="project-note">{project.note}</p>}
            </div>
          </article>
        ))}
      </div>

      <PythonGameWidget />
    </div>
  );
}
