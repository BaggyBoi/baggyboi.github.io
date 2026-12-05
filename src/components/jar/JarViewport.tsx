import type { PropsWithChildren } from "react";
import FloatingJarBtn from "./FloatingJarBtn";
import ShakeJarBtn from "./ShakeJarBtn";
import FluidBackground from "../effects/FluidBackground";
import PirateOceanBg from "../themes/PirateOceanBg";
import { useThemeJar } from "../../context/ThemeJarContext";

export default function JarViewport({ children }: PropsWithChildren) {
  const {
    currentTheme,
    isJarZoomed,
    isShaking,
    shakeIterations,
  } = useThemeJar();

  return (
    <div
      className={`jar-viewport${isJarZoomed ? " jar-viewport--zoomed" : ""}`}
      data-theme={currentTheme.toLowerCase()}
    >
      {currentTheme === "Pirate" && <PirateOceanBg />}
      {currentTheme === "Child" && <FluidBackground />}
      <div
        className={`jar-stage${isJarZoomed ? " jar-stage--zoomed" : ""}`}
      >
        <div
          className={`jar-scene${isJarZoomed ? " jar-scene--zoomed" : ""}`}
        >
          <div
            className={`jar-shake-layer${isShaking ? " jar-shake-layer--shaking" : ""}`}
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
      <FloatingJarBtn />
    </div>
  );
}
