import { NavLink } from "react-router-dom";
import { portfolioData } from "../../data/portfolioData";
import { useThemeJar } from "../../context/ThemeJarContext";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/about", label: "About", end: false },
  { to: "/projects", label: "Projects", end: false },
];

export default function Navbar() {
  const { name } = portfolioData;
  const { currentTheme, themeCopyKey, isPhosphorUnlocked, selectTheme } = useThemeJar();
  const isPhosphor = themeCopyKey === "phosphor";

  return (
    <header className={`site-header${isPhosphorUnlocked ? " site-header--theme-picker" : ""}`}>
      <NavLink className="wordmark" to="/" aria-label={`${name}, home`}>
        <span className="wordmark-mark" aria-hidden="true">
          {name.charAt(0).toLowerCase()}.
        </span>
        <span>{name}</span>
      </NavLink>
      <nav className="main-nav" aria-label="Main navigation">
        {links.map(({ to, label, end }) => (
          <NavLink
            key={to}
            aria-label={label}
            className={({ isActive }) =>
              isActive ? "nav-link nav-link-active" : "nav-link"
            }
            to={to}
            end={end}
          >
            {isPhosphor ? `./${label.toLowerCase()}` : label}
          </NavLink>
        ))}
      </nav>
      {isPhosphorUnlocked && (
      <label className="theme-switcher" title="Choose a theme">
        <span className="theme-switcher__label">Theme</span>
        <select
          aria-label="Choose site theme"
          value={themeCopyKey}
          onChange={(event) => selectTheme(event.target.value as typeof themeCopyKey)}
        >
          <option value="pirate">Pirate</option>
          <option value="child">Child</option>
          <option value="cyberpunk">Cyberpunk</option>
          <option value="fantasy">Fantasy</option>
          <option value="phosphor" disabled={!isPhosphorUnlocked} title="Beat 500 in the game to unlock">
            {isPhosphorUnlocked ? "Phosphor" : "🔒 Phosphor · locked"}
          </option>
        </select>
      </label>
      )}
      <div className="fantasy-hud" role="group" aria-label="Character status" hidden={currentTheme !== "Fantasy"}>
        <svg
          className="fantasy-hud__emblem"
          viewBox="0 0 16 24"
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          <rect x="6" y="12" width="4" height="10" fill="#71402e" />
          <rect x="4" y="19" width="8" height="3" fill="#c29a5a" />
          <rect x="5" y="7" width="6" height="6" fill="#f3a347" />
          <rect x="6" y="3" width="4" height="5" fill="#ffe18a" />
          <rect x="7" y="0" width="2" height="4" fill="#fff2b7" />
          <rect x="3" y="5" width="3" height="4" fill="#dc7545" />
          <rect x="10" y="5" width="3" height="4" fill="#dc7545" />
        </svg>
        <div className="fantasy-hud__stats">
          <div
            className="fantasy-stat"
            role="meter"
            aria-label="Health"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={82}
          >
            <span className="fantasy-stat__label">HP</span>
            <span className="fantasy-stat__track" aria-hidden="true">
              <span style={{ width: "82%" }} />
            </span>
            <span className="fantasy-stat__value">82</span>
          </div>
          <div
            className="fantasy-stat fantasy-stat--mana"
            role="meter"
            aria-label="Mana"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={64}
          >
            <span className="fantasy-stat__label">MANA</span>
            <span className="fantasy-stat__track" aria-hidden="true">
              <span style={{ width: "64%" }} />
            </span>
            <span className="fantasy-stat__value">64</span>
          </div>
        </div>
        <div className="fantasy-hud__quest">
          <span>QUEST</span>
          <strong>03 · ACTIVE</strong>
        </div>
        <svg
          className="fantasy-hud__emblem fantasy-hud__emblem--sword"
          viewBox="0 0 16 24"
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          <rect x="6" y="0" width="4" height="13" fill="#d9d2d7" />
          <rect x="5" y="3" width="2" height="8" fill="#fff5da" />
          <rect x="4" y="12" width="8" height="3" fill="#c79b55" />
          <rect x="7" y="15" width="2" height="6" fill="#79513b" />
          <rect x="5" y="20" width="6" height="3" fill="#c79b55" />
        </svg>
      </div>
    </header>
  );
}
