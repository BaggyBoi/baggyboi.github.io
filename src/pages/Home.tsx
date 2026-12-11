import { portfolioData, themeCopy } from "../data/portfolioData";
import { useThemeJar } from "../context/ThemeJarContext";
import ShipActionLink from "../components/themes/ShipActionLink";
import ChildDoodles from "../components/effects/ChildDoodles";
import DitheredTextCanvas from "../components/effects/DitheredTextCanvas";
import PhosphorTypedHeadline from "../components/themes/PhosphorTypedHeadline";

export default function Home() {
  const { name, intro, profileImage } = portfolioData;
  const { currentTheme, themeCopyKey } = useThemeJar();
  const copy = themeCopy[themeCopyKey];
  const isChildTheme = currentTheme === "Child";
  const isFantasyTheme = currentTheme === "Fantasy";
  const isPhosphorTheme = currentTheme === "Phosphor";

  return (
    <div className="page home-page">
      <section className="home-hero">
        <div className="hero-copy">
          <p className="eyebrow hero-kicker">
            {copy.greeting} {name} <span>✳</span>
          </p>
          <h1 aria-label={isChildTheme ? copy.homeHeading : undefined}>
            {isPhosphorTheme ? (
              <PhosphorTypedHeadline text={copy.homeHeading} />
            ) : isChildTheme ? (
              <DitheredTextCanvas text={copy.homeHeading} />
            ) : (
              copy.homeHeading
            )}
          </h1>
          <p className="hero-intro">{isPhosphorTheme ? "SITE 1101 // PERSONAL ARCHIVE" : intro}</p>
          <p className="draft-note">{portfolioData.introNote}</p>
          <div className="hero-actions">
            <ShipActionLink className="button button-dark" to="/projects">
              {copy.homeButton} <span aria-hidden="true">↗</span>
            </ShipActionLink>
            <ShipActionLink className="text-link" to="/about">
              {isChildTheme ? "abt me!" : "A little about me"}
            </ShipActionLink>
          </div>
        </div>
        <div className="portrait-card">
          <div className="portrait-frame">
            {profileImage && (
              <img
                src={profileImage}
                alt={`${name}, profile`}
                onError={(event) => {
                  event.currentTarget.hidden = true;
                }}
              />
            )}
            <span className="portrait-fallback" aria-hidden="true">
              {isChildTheme ? (
                <>
                  draw
                  <br />
                  me!
                </>
              ) : (
                <>
                  add
                  <br />
                  photo
                </>
              )}
            </span>
          </div>
          <span className="portrait-caption">
            {isPhosphorTheme ? "IMG_001.DAT" : isChildTheme ? "my very own picture" : "A spot for your photo"}
          </span>
          <span className="portrait-stamp" aria-hidden="true">
            {isChildTheme ? "ME" : "SITE"}
            <br />
            {isChildTheme ? "!" : "1101"}
          </span>
        </div>
        {isChildTheme ? (
          <ChildDoodles />
        ) : (
          <>
            <span
              className="hero-decoration hero-decoration-one"
              aria-hidden="true"
            >
              ✳
            </span>
            <span
              className="hero-decoration hero-decoration-two"
              aria-hidden="true"
            >
              •
            </span>
          </>
        )}
      </section>

      <section className="home-next" aria-label="Explore the portfolio">
        <div>
          <span className="section-index">
            {isChildTheme
              ? "01 / MY STORY"
              : isFantasyTheme
                ? "01 / CHARACTER RECORD"
                : "01 / THE BACKGROUND"}
          </span>
          <h2>
            {isChildTheme
              ? "a little bit about me!"
              : isFantasyTheme
                ? "The road so far."
                : "More than a list of links."}
          </h2>
          <p>
            A growing record of classwork, experiments, and the skills behind
            them.
          </p>
        </div>
        <ShipActionLink
          className="round-link"
          to="/about"
          aria-label={isPhosphorTheme ? undefined : "Read about me"}
        >
          <span aria-hidden="true">↗</span>
        </ShipActionLink>
        <div>
          <span className="section-index">
            {isChildTheme
              ? "02 / MY STUFF"
              : isFantasyTheme
                ? "02 / ACTIVE QUESTS"
                : "02 / THE BUILDS"}
          </span>
          <h2>
            {isChildTheme
              ? "look what i made!"
              : isFantasyTheme
                ? "Enter the quest log."
                : "Made, tested, learned."}
          </h2>
          <p>
            Browse the course projects and play the original Low-Effort Python
            Game 2 in your browser.
          </p>
        </div>
        <ShipActionLink
          className="round-link"
          to="/projects"
          aria-label="Browse projects"
        >
          <span aria-hidden="true">↗</span>
        </ShipActionLink>
      </section>
    </div>
  );
}
