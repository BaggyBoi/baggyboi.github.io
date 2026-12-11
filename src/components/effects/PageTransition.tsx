import { useEffect, useRef, useState, type PropsWithChildren } from "react";
import { Routes, useLocation } from "react-router-dom";
import PixelDitherDissolve, {
  PIXEL_DITHER_DURATION_MS,
} from "./PixelDitherDissolve";
import { useThemeJar } from "../../context/ThemeJarContext";

type TransitionPhase = "idle" | "glitching" | "dissolving" | "channel-switch";

export default function PageTransition({ children }: PropsWithChildren) {
  const location = useLocation();
  const { currentTheme } = useThemeJar();
  const [displayLocation, setDisplayLocation] = useState(location);
  const [phase, setPhase] = useState<TransitionPhase>("idle");
  const [transitionRun, setTransitionRun] = useState(0);
  const previousPath = useRef(location.pathname);
  const themeRef = useRef(currentTheme);

  useEffect(() => {
    themeRef.current = currentTheme;
  }, [currentTheme]);

  useEffect(() => {
    if (location.pathname === previousPath.current) return;

    const fromPath = previousPath.current;
    previousPath.current = location.pathname;
    const destination = location;

    const nextPhase: TransitionPhase | null =
      themeRef.current === "Cyberpunk"
        ? "glitching"
        : themeRef.current === "Fantasy"
          ? "dissolving"
          : themeRef.current === "Phosphor" && fromPath === "/" && location.pathname === "/projects" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "channel-switch"
            : null;

    if (nextPhase === null) {
      setDisplayLocation(destination);
      setPhase("idle");
      return;
    }

    setTransitionRun((run) => run + 1);
    const duration =
      nextPhase === "glitching" ? 500 : nextPhase === "channel-switch" ? 620 : PIXEL_DITHER_DURATION_MS;
    setPhase(nextPhase);
    const routeTimer = window.setTimeout(
      () => setDisplayLocation(destination),
      duration / 2,
    );
    const finishTimer = window.setTimeout(
      () => setPhase("idle"),
      duration,
    );

    return () => {
      window.clearTimeout(routeTimer);
      window.clearTimeout(finishTimer);
    };
  }, [location.pathname]);

  const isGlitching = phase === "glitching" && currentTheme === "Cyberpunk";
  const isDissolving = phase === "dissolving" && currentTheme === "Fantasy";
  const isChannelSwitching = phase === "channel-switch" && currentTheme === "Phosphor";
  const isTransitioning = isGlitching || isDissolving || isChannelSwitching;

  return (
    <div
      className="page-transition"
      data-theme={currentTheme.toLowerCase()}
      data-phase={
        isGlitching ? "glitching" : isDissolving ? "dissolving" : isChannelSwitching ? "channel-switch" : "idle"
      }
      aria-busy={isTransitioning}
    >
      <div className="page-transition__content">
        <Routes
          location={
            currentTheme === "Cyberpunk" || currentTheme === "Fantasy" || currentTheme === "Phosphor"
              ? displayLocation
              : location
          }
        >
          {children}
        </Routes>
      </div>
      <PixelDitherDissolve active={isDissolving} run={transitionRun} />
      {isChannelSwitching && <div className="phosphor-channel-switch" aria-hidden="true" />}
    </div>
  );
}
