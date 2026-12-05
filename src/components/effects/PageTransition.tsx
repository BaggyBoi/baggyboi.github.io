import { useEffect, useRef, useState, type PropsWithChildren } from "react";
import { Routes, useLocation } from "react-router-dom";
import { useThemeJar } from "../../context/ThemeJarContext";

type TransitionPhase = "idle" | "glitching";

export default function PageTransition({ children }: PropsWithChildren) {
  const location = useLocation();
  const { currentTheme } = useThemeJar();
  const [displayLocation, setDisplayLocation] = useState(location);
  const [phase, setPhase] = useState<TransitionPhase>("idle");
  const previousPath = useRef(location.pathname);
  const themeRef = useRef(currentTheme);

  useEffect(() => {
    themeRef.current = currentTheme;
  }, [currentTheme]);

  useEffect(() => {
    if (location.pathname === previousPath.current) return;

    previousPath.current = location.pathname;
    const destination = location;

    if (themeRef.current !== "Cyberpunk") {
      setDisplayLocation(destination);
      setPhase("idle");
      return;
    }

    setPhase("glitching");
    const routeTimer = window.setTimeout(
      () => setDisplayLocation(destination),
      250,
    );
    const finishTimer = window.setTimeout(() => setPhase("idle"), 500);

    return () => {
      window.clearTimeout(routeTimer);
      window.clearTimeout(finishTimer);
    };
  }, [location.pathname]);

  const isGlitching = phase === "glitching" && currentTheme === "Cyberpunk";

  return (
    <div
      className="page-transition"
      data-theme={currentTheme.toLowerCase()}
      data-phase={isGlitching ? "glitching" : "idle"}
      aria-busy={isGlitching}
    >
      <div className="page-transition__content">
        <Routes
          location={currentTheme === "Cyberpunk" ? displayLocation : location}
        >
          {children}
        </Routes>
      </div>
    </div>
  );
}
