import PythonGameWidget from "../components/projects/PythonGameWidget";
import SimpleTextFighterWidget from "../components/projects/SimpleTextFighterWidget";
import { portfolioData, themeCopy } from "../data/portfolioData";
import { useThemeJar } from "../context/ThemeJarContext";
import GiftPopup from "../components/game/GiftPopup";

export default function Projects() {
  const projects = portfolioData.projects;
  const courseProjects = projects.filter((project) => project.category === "course");
  const personalProjects = projects.filter((project) => project.category === "personal");
  const { currentTheme, themeCopyKey, isPhosphorUnlocked } = useThemeJar();
  const isFantasyTheme = currentTheme === "Fantasy";
  const isPhosphorTheme = currentTheme === "Phosphor";

  const renderProjectCard = (project: (typeof projects)[number]) => (
    <article
      className="project-card"
      data-project-number={project.number}
      key={project.number}
    >
      <div className="project-image-wrap">
        <img
          className={`project-image ${project.imageClass ?? ""}`}
          src={project.image}
          alt={project.imageAlt}
        />
        <span className="project-number">{project.number}</span>
      </div>
      <div className="project-card-body">
        {isPhosphorTheme && (
          <p className="phosphor-file-meta">-rw-r--r-- 1 humbat users {String(12 + Number(project.number) * 3).padStart(3, " ")}K 2026-12-{String(10 + Number(project.number)).padStart(2, "0")}</p>
        )}
        {isFantasyTheme && (
          <p className="quest-kicker">
            QUEST {project.number} - GUILD RECORD
          </p>
        )}
        <div className="project-title-line">
          <h2>{project.title}</h2>
          {project.badge && <span className="live-tag">{project.badge}</span>}
        </div>
        <p>{project.description}</p>
        <ul className="tag-list" aria-label="Project technologies">
          {project.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
        {project.note && <p className="project-note">{project.note}</p>}
        {project.repositoryUrl && (
          <a
            className="github-link project-repository-link"
            href={project.repositoryUrl}
            target="_blank"
            rel="noreferrer"
            aria-label={`View ${project.title} on GitHub`}
          >
            View source on GitHub ↗
          </a>
        )}
        {project.videoUrl && (
          <a
            className="github-link project-repository-link"
            href={project.videoUrl}
            target="_blank"
            rel="noreferrer"
            aria-label={`Watch instructor video for ${project.title}`}
          >
            Watch instructor video ↗
          </a>
        )}
      </div>
    </article>
  );

  return (
    <div className="page projects-page">
      {!isPhosphorUnlocked && (
        <GiftPopup message={themeCopy[themeCopyKey].giftMessage} theme={themeCopyKey} />
      )}
      <header className="page-heading projects-heading">
        <div>
          <p className="eyebrow">
            {isPhosphorTheme
              ? "DIRECTORY // SELECTED BUILDS"
              : isFantasyTheme
              ? "Quest log · active records"
              : "Selected coursework & experiments"}
          </p>
          <h1>{themeCopy[themeCopyKey].projectsHeading}</h1>
        </div>
        <p>
          {isPhosphorTheme
            ? "Choose a file from the archive to inspect its contents."
            : isFantasyTheme
            ? "Choose a quest record to inspect the skills, trials, and rewards earned along the way."
            : "Ain't much but it's honest work... well it isn't because I did only the imagining, not the doing."}
        </p>
      </header>

      <section className="project-group" aria-labelledby="course-projects-heading">
        <header className="project-group-heading">
          <div>
            <p className="eyebrow">Course assignments · 01–03</p>
            <h2 id="course-projects-heading">Course projects</h2>
          </div>
          <p>Projects 1, 2, and 3 assigned by the course instructor.</p>
        </header>
        <div className="project-grid">{courseProjects.map(renderProjectCard)}</div>
      </section>

      <section className="project-group" aria-labelledby="personal-projects-heading">
        <header className="project-group-heading">
          <div>
            <p className="eyebrow">Side quests · personal builds</p>
            <h2 id="personal-projects-heading">Goofy personal projects</h2>
          </div>
          <p>Games, experiments, and other things I made for fun.</p>
        </header>
        <div className="project-grid">
          {personalProjects.map(renderProjectCard)}
        </div>
        <PythonGameWidget />
        <SimpleTextFighterWidget />
      </section>
    </div>
  );
}
