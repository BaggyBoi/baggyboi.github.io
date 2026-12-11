import { portfolioData } from "../../data/portfolioData";
import { useThemeJar } from "../../context/ThemeJarContext";

export default function Footer() {
  const { themeCopyKey } = useThemeJar();
  return (
    <footer className="site-footer">
      {themeCopyKey === "phosphor" && (
        <button
          className="phosphor-amber-toggle"
          type="button"
          onClick={(event) => event.currentTarget.closest(".theme-phosphor")?.classList.toggle("theme-phosphor--amber")}
        >
          [AMBER]
        </button>
      )}
      <p>Vibe coded slop by none other than Humbat Allahverdiyev.</p>
      <a
        className="github-link"
        href={portfolioData.githubUrl}
        target="_blank"
        rel="noreferrer"
        aria-label="Open the website's GitHub repository"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="github-icon"
          fill="currentColor"
        >
          <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.68-3.76-1.32-3.76-1.32-.5-1.3-1.24-1.64-1.24-1.64-1.01-.7.08-.69.08-.69 1.12.08 1.71 1.15 1.71 1.15 1 .1.77 2.67 3.36 1.9.1-.73.4-1.22.72-1.5-2.48-.28-5.08-1.24-5.08-5.53 0-1.22.44-2.21 1.15-2.99-.12-.28-.5-1.42.11-2.95 0 0 .94-.3 3.05 1.14a10.6 10.6 0 0 1 5.55 0c2.11-1.43 3.05-1.14 3.05-1.14.61 1.53.23 2.67.11 2.95.71.78 1.14 1.77 1.14 2.99 0 4.3-2.6 5.25-5.09 5.52.4.35.76 1.03.76 2.08v3.08c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" />
        </svg>
        <span>GitHub</span>
      </a>
    </footer>
  );
}
