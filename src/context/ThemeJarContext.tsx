import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";
import type { ThemeName } from "../data/portfolioData";
import useSecretUnlock from "../hooks/useSecretUnlock";
import PhosphorBootOverlay from "../components/themes/PhosphorBootOverlay";

const themes = [
  { label: "Pirate", copyKey: "pirate" },
  { label: "Child", copyKey: "child" },
  { label: "Cyberpunk", copyKey: "cyberpunk" },
  { label: "Fantasy", copyKey: "fantasy" },
  { label: "Phosphor", copyKey: "phosphor" },
] as const satisfies readonly { label: string; copyKey: ThemeName }[];

interface ThemeJarContextValue {
  themeIndex: number;
  currentTheme: string;
  themeCopyKey: ThemeName;
  isJarZoomed: boolean;
  isShaking: boolean;
  shakePhase: ShakePhase;
  shakeIterations: number;
  isShakeFlowBusy: boolean;
  isPhosphorUnlocked: boolean;
  selectTheme: (theme: ThemeName) => void;
  toggleJarZoom: () => void;
  zoomJarIn: () => boolean;
  completeJarZoom: () => void;
  triggerJarShake: () => void;
  completeJarShake: () => void;
}

export type ShakePhase = "idle" | "shaking" | "waiting" | "zoomed";

const ThemeJarContext = createContext<ThemeJarContextValue | null>(null);

export function ThemeJarProvider({ children }: PropsWithChildren) {
  const isPhosphorUnlocked = useSecretUnlock();
  const [themeIndex, setThemeIndex] = useState(0);
  const [showPhosphorBoot, setShowPhosphorBoot] = useState(false);
  const [isJarZoomed, setIsJarZoomed] = useState(false);
  const [shakePhase, setShakePhase] = useState<ShakePhase>("idle");
  const [shakeIterations, setShakeIterations] = useState(0);
  const shakePhaseRef = useRef<ShakePhase>("idle");
  const isJarZoomedRef = useRef(false);
  const wasPhosphorUnlocked = useRef(isPhosphorUnlocked);

  useEffect(() => {
    if (isPhosphorUnlocked && !wasPhosphorUnlocked.current) {
      setShowPhosphorBoot(true);
    }
    wasPhosphorUnlocked.current = isPhosphorUnlocked;
  }, [isPhosphorUnlocked]);

  useEffect(() => {
    if (!isPhosphorUnlocked && themeIndex === themes.length - 1) {
      setThemeIndex(themes.length - 2);
    }
  }, [isPhosphorUnlocked, themeIndex]);

  const selectTheme = useCallback((theme: ThemeName) => {
    const index = themes.findIndex((entry) => entry.copyKey === theme);
    if (index < 0 || (theme === "phosphor" && !isPhosphorUnlocked)) return;
    setThemeIndex(index);
  }, [isPhosphorUnlocked]);

  const updateShakePhase = useCallback((phase: ShakePhase) => {
    shakePhaseRef.current = phase;
    setShakePhase(phase);
  }, []);

  const toggleJarZoom = useCallback(() => {
    if (shakePhaseRef.current === "shaking" || shakePhaseRef.current === "waiting") return;
    const nextZoomState = !isJarZoomedRef.current;
    isJarZoomedRef.current = nextZoomState;
    setIsJarZoomed(nextZoomState);
    if (shakePhaseRef.current === "zoomed") updateShakePhase("idle");
  }, [updateShakePhase]);

  const zoomJarIn = useCallback(() => {
    if (shakePhaseRef.current !== "waiting") return false;
    const transitionNeeded = isJarZoomedRef.current;
    if (transitionNeeded) {
      isJarZoomedRef.current = false;
      setIsJarZoomed(false);
    }
    return transitionNeeded;
  }, []);

  const completeJarZoom = useCallback(() => {
    if (shakePhaseRef.current !== "waiting") return;
    updateShakePhase("zoomed");
  }, [updateShakePhase]);

  const triggerJarShake = useCallback(() => {
    if (shakePhaseRef.current !== "idle" && shakePhaseRef.current !== "zoomed") return;

    const iterations = Math.floor(Math.random() * 4) + 2;
    setShakeIterations(iterations);
    updateShakePhase("shaking");
  }, [updateShakePhase]);

  const completeJarShake = useCallback(() => {
    if (shakePhaseRef.current !== "shaking") return;
    setThemeIndex((previousIndex) =>
      (previousIndex + 1) % (isPhosphorUnlocked ? themes.length : themes.length - 1),
    );
    updateShakePhase("waiting");
  }, [isPhosphorUnlocked, updateShakePhase]);

  const isShaking = shakePhase === "shaking";
  const isShakeFlowBusy = shakePhase === "shaking" || shakePhase === "waiting";

  const value = useMemo(
    () => ({
      themeIndex,
      currentTheme: themes[themeIndex].label,
      themeCopyKey: themes[themeIndex].copyKey,
      isJarZoomed,
      isShaking,
      shakePhase,
      shakeIterations,
      isShakeFlowBusy,
      isPhosphorUnlocked,
      selectTheme,
      toggleJarZoom,
      zoomJarIn,
      completeJarZoom,
      triggerJarShake,
      completeJarShake,
    }),
    [
      themeIndex,
      isJarZoomed,
      isShaking,
      shakePhase,
      shakeIterations,
      isShakeFlowBusy,
      isPhosphorUnlocked,
      selectTheme,
      toggleJarZoom,
      zoomJarIn,
      completeJarZoom,
      triggerJarShake,
      completeJarShake,
    ],
  );

  return (
    <ThemeJarContext.Provider value={value}>
      {children}
      {showPhosphorBoot && (
        <PhosphorBootOverlay
          onComplete={() => {
            setThemeIndex(themes.length - 1);
            setShowPhosphorBoot(false);
          }}
        />
      )}
    </ThemeJarContext.Provider>
  );
}

export function useThemeJar() {
  const context = useContext(ThemeJarContext);
  if (!context) {
    throw new Error("useThemeJar must be used within a ThemeJarProvider");
  }
  return context;
}
