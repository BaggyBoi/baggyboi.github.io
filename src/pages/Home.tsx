import { portfolioData, themeCopy } from "../data/portfolioData";
import { useThemeJar } from "../context/ThemeJarContext";
import ShipActionLink from "../components/themes/ShipActionLink";

export default function Home() {
  const { name, intro, profileImage } = portfolioData;
  const { themeCopyKey } = useThemeJar();
  const copy = themeCopy[themeCopyKey];

  return (
    <div className="page home-page">
      <section className="home-hero">
        <div className="hero-copy">
          <p className="eyebrow hero-kicker">
            {copy.greeting} {name} <span>✳</span>
          </p>
          <h1>{copy.homeHeading}</h1>
          <p className="hero-intro">{intro}</p>
          <p className="draft-note">{portfolioData.introNote}</p>
          <div className="hero-actions">
            <ShipActionLink className="button button-dark" to="/projects">
              {copy.homeButton} <span aria-hidden="true">↗</span>
            </ShipActionLink>
            <ShipActionLink className="text-link" to="/about">
              A little about me
            </ShipActionLink>
          </div>
        </div>
        <div className="portrait-card">
          <div className="portrait-frame">
            <img
              src={profileImage}
              alt={`${name}, profile`}
              onError={(event) => {
                event.currentTarget.hidden = true;
              }}
            />
            <span className="portrait-fallback" aria-hidden="true">
              add
              <br />
              photo
            </span>
          </div>
          <span className="portrait-caption">A spot for your photo</span>
          <span className="portrait-stamp" aria-hidden="true">
            SITE
            <br />
            1101
          </span>
        </div>
        <span className="hero-decoration hero-decoration-one" aria-hidden="true">
          ✳
        </span>
        <span className="hero-decoration hero-decoration-two" aria-hidden="true">
          •
        </span>
      </section>

      <section className="home-next" aria-label="Explore the portfolio">
        <div>
          <span className="section-index">01 / THE BACKGROUND</span>
          <h2>More than a list of links.</h2>
          <p>
            A growing record of classwork, experiments, and the skills behind
            them.
          </p>
        </div>
        <ShipActionLink
          className="round-link"
          to="/about"
          aria-label="Read about me"
        >
          <span aria-hidden="true">↗</span>
        </ShipActionLink>
        <div>
          <span className="section-index">02 / THE BUILDS</span>
          <h2>Made, tested, learned.</h2>
          <p>
            Browse the course projects and try the little Fruit Collector game.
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
