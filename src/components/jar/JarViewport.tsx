import { useEffect, useRef, useState } from "react";
import type { AnimationEvent, PropsWithChildren, TransitionEvent } from "react";
import FloatingJarBtn from "./FloatingJarBtn";
import ShakeJarBtn from "./ShakeJarBtn";
import FluidBackground from "../effects/FluidBackground";
import PirateOceanBg from "../themes/PirateOceanBg";
import PhosphorBg from "../themes/PhosphorBg";
import { useThemeJar } from "../../context/ThemeJarContext";
import { JAR_ZOOM_TRANSITION_FALLBACK_MS, ZOOM_AFTER_THEME_MS } from "./jarTiming";

const jarAchievementStorageKey = "portfolio-jar-achievement-unlocked";

export default function JarViewport({ children }: PropsWithChildren) {
  const {
    currentTheme,
    isJarZoomed,
    isShaking,
    shakePhase,
    shakeIterations,
    zoomJarIn,
    completeJarZoom,
    completeJarShake,
  } = useThemeJar();
  const [jarUnlocked, setJarUnlocked] = useState(false);
  const [showJarAchievement, setShowJarAchievement] = useState(false);
  const [showChildFluidWarning, setShowChildFluidWarning] = useState(false);
  const autoZoomTimer = useRef<number | null>(null);
  const zoomFallbackTimer = useRef<number | null>(null);
  const isAutoZooming = useRef(false);
  useEffect(() => {
    if (shakePhase === "shaking") {
      if (autoZoomTimer.current !== null) {
        window.clearTimeout(autoZoomTimer.current);
        autoZoomTimer.current = null;
      }
      if (zoomFallbackTimer.current !== null) {
        window.clearTimeout(zoomFallbackTimer.current);
        zoomFallbackTimer.current = null;
      }
      isAutoZooming.current = false;
      return;
    }

    if (shakePhase !== "waiting") return;
    autoZoomTimer.current = window.setTimeout(() => {
      autoZoomTimer.current = null;
      const transitionNeeded = zoomJarIn();
      if (!transitionNeeded) {
        completeJarZoom();
        return;
      }

      isAutoZooming.current = true;
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      zoomFallbackTimer.current = window.setTimeout(() => {
        zoomFallbackTimer.current = null;
        if (!isAutoZooming.current) return;
        isAutoZooming.current = false;
        completeJarZoom();
      }, reducedMotion ? 50 : JAR_ZOOM_TRANSITION_FALLBACK_MS);
    }, ZOOM_AFTER_THEME_MS);

    return () => {
      if (autoZoomTimer.current !== null) {
        window.clearTimeout(autoZoomTimer.current);
        autoZoomTimer.current = null;
      }
    };
  }, [completeJarZoom, shakePhase, zoomJarIn]);

  useEffect(() => () => {
    if (autoZoomTimer.current !== null) window.clearTimeout(autoZoomTimer.current);
    if (zoomFallbackTimer.current !== null) window.clearTimeout(zoomFallbackTimer.current);
  }, []);

  const handleJarZoomTransitionEnd = (event: TransitionEvent<HTMLDivElement>) => {
    if (
      event.target !== event.currentTarget ||
      event.propertyName !== "transform" ||
      !isAutoZooming.current
    ) return;

    isAutoZooming.current = false;
    if (zoomFallbackTimer.current !== null) {
      window.clearTimeout(zoomFallbackTimer.current);
      zoomFallbackTimer.current = null;
    }
    completeJarZoom();
  };

  const handleJarShakeAnimationEnd = (event: AnimationEvent<HTMLDivElement>) => {
    if (
      event.target !== event.currentTarget ||
      event.animationName !== "jar-shake"
    ) return;
    completeJarShake();
  };

  useEffect(() => {
    let alreadyUnlocked = false;
    try {
      alreadyUnlocked =
        window.localStorage.getItem(jarAchievementStorageKey) === "true";
    } catch (error) {
      console.error("Could not read the jar achievement from local storage.", error);
    }

    if (alreadyUnlocked) {
      setJarUnlocked(true);
      return;
    }

    const unlockTimer = window.setTimeout(() => {
      setJarUnlocked(true);
      setShowJarAchievement(true);
      try {
        window.localStorage.setItem(jarAchievementStorageKey, "true");
      } catch (error) {
        console.error("Could not save the jar achievement to local storage.", error);
      }
    }, 3000);

    return () => window.clearTimeout(unlockTimer);
  }, []);

  useEffect(() => {
    if (!showJarAchievement) return;

    const toastTimer = window.setTimeout(() => {
      setShowJarAchievement(false);
    }, 4500);

    return () => window.clearTimeout(toastTimer);
  }, [showJarAchievement]);

  useEffect(() => {
    setShowChildFluidWarning(false);
    if (currentTheme !== "Child") return;

    const warningTimer = window.setTimeout(() => {
      setShowChildFluidWarning(true);
    }, 60_000);

    return () => window.clearTimeout(warningTimer);
  }, [currentTheme]);

  return (
    <div
      className={`jar-viewport${isJarZoomed ? " jar-viewport--zoomed" : ""}${currentTheme === "Phosphor" ? " theme-phosphor" : ""}`}
      data-theme={currentTheme.toLowerCase()}
    >
      {currentTheme === "Pirate" && <PirateOceanBg />}
      {currentTheme === "Child" && <FluidBackground />}
      {currentTheme === "Phosphor" && <PhosphorBg />}
      <div
        className={`jar-stage${isJarZoomed ? " jar-stage--zoomed" : ""}`}
      >
        <div
          className={`jar-scene${isJarZoomed ? " jar-scene--zoomed" : ""}`}
          onTransitionEnd={handleJarZoomTransitionEnd}
        >
          <div
            className={`jar-shake-layer${isShaking ? " jar-shake-layer--shaking" : ""}`}
            onAnimationEnd={handleJarShakeAnimationEnd}
            style={
              isShaking ? { animationIterationCount: shakeIterations } : undefined
            }
          >
            <div
              className="jar-website"
              role={isJarZoomed ? "region" : undefined}
              aria-label={isJarZoomed ? "Website inside the jar" : undefined}
              tabIndex={isJarZoomed ? 0 : undefined}
            >
              {children}
            </div>
            <svg
              className="jar-glass-art"
              viewBox="0 0 1600 1000"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="jar-glass" x1="0" x2="1" y1="0" y2="1">
                  <stop offset="0" stopColor="#ffffff" stopOpacity=".18" />
                  <stop offset=".48" stopColor="#b9e8ef" stopOpacity=".04" />
                  <stop offset="1" stopColor="#ffffff" stopOpacity=".2" />
                </linearGradient>
              </defs>
              <path
                d="M170 42H1190c72 0 116 47 116 119v179c0 42 23 62 65 62h117v196h-117c-42 0-65 20-65 62v179c0 72-44 119-116 119C900 965 520 965 170 930c-72 0-116-47-116-119V161c0-72 44-119 116-119Z"
                fill="url(#jar-glass)"
                stroke="#d7f0f2"
                strokeWidth="12"
              />
              <path
                d="M170 70h1010c59 0 97 37 97 96v167c0 59 35 96 94 96"
                fill="none"
                stroke="#fff"
                strokeOpacity=".65"
                strokeWidth="8"
                strokeLinecap="round"
              />
              <path
                d="M1490 414h78v172h-78c-52 0-78-27-78-86s26-86 78-86Z"
                fill="#9a6840"
                stroke="#e2bb8a"
                strokeWidth="10"
              />
              <path
                d="M1515 432v136m25-136v136"
                stroke="#5d3d2c"
                strokeOpacity=".55"
                strokeWidth="8"
              />
              <path
                d="M170 906c300 35 690 35 1010 0"
                fill="none"
                stroke="#fff"
                strokeOpacity=".3"
                strokeWidth="6"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
        {isJarZoomed && <ShakeJarBtn />}
      </div>
      {showJarAchievement && (
        <div className="jar-achievement-toast" role="status" aria-live="polite">
          <strong>Achievement unlocked!</strong>
          <span>You found the jar.</span>
        </div>
      )}
      {jarUnlocked && (
        <FloatingJarBtn isUnlocking={showJarAchievement} />
      )}
      {showChildFluidWarning && currentTheme === "Child" && (
        <aside
          className="child-fluid-warning"
          role="alert"
          aria-label="Child theme fluid simulation warning"
        >
          <p>dont stay here too long, the webgl fluid simulation breaks!</p>
          <button
            type="button"
            onClick={() => setShowChildFluidWarning(false)}
            aria-label="Dismiss warning"
          >
            Got it
          </button>
        </aside>
      )}
    </div>
  );
}
