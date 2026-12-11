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
  shakeIterations: number;
  isShakeFlowBusy: boolean;
  isPhosphorUnlocked: boolean;
  selectTheme: (theme: ThemeName) => void;
  finishShakeFlow: () => void;
  toggleJarZoom: () => void;
  triggerJarShake: () => void;
}

const ThemeJarContext = createContext<ThemeJarContextValue | null>(null);

export function ThemeJarProvider({ children }: PropsWithChildren) {
  const isPhosphorUnlocked = useSecretUnlock();
  const [themeIndex, setThemeIndex] = useState(0);
  const [showPhosphorBoot, setShowPhosphorBoot] = useState(false);
  const [isJarZoomed, setIsJarZoomed] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const [isShakeFlowBusy, setIsShakeFlowBusy] = useState(false);
  const [shakeIterations, setShakeIterations] = useState(0);
  const shakeTimeout = useRef<number | null>(null);
  const shakeFlowBusyRef = useRef(false);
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

  const toggleJarZoom = useCallback(() => {
    setIsJarZoomed((zoomed) => !zoomed);
  }, []);

  const finishShakeFlow = useCallback(() => {
    if (!shakeFlowBusyRef.current) return;
    shakeFlowBusyRef.current = false;
    setIsShakeFlowBusy(false);
  }, []);

  const triggerJarShake = useCallback(() => {
    if (shakeTimeout.current !== null || shakeFlowBusyRef.current) return;

    const iterations = Math.floor(Math.random() * 4) + 2;
    shakeFlowBusyRef.current = true;
    setIsShakeFlowBusy(true);
    if (isJarZoomed) toggleJarZoom();
    setShakeIterations(iterations);
    setIsShaking(true);
    shakeTimeout.current = window.setTimeout(() => {
      setThemeIndex((previousIndex) =>
        (previousIndex + 1) % (isPhosphorUnlocked ? themes.length : themes.length - 1),
      );
      setIsShaking(false);
      shakeTimeout.current = null;
    }, iterations * 500);
  }, [isJarZoomed, isPhosphorUnlocked, toggleJarZoom]);

  useEffect(
    () => () => {
      if (shakeTimeout.current !== null) {
        window.clearTimeout(shakeTimeout.current);
      }
    },
    [],
  );

  const value = useMemo(
    () => ({
      themeIndex,
      currentTheme: themes[themeIndex].label,
      themeCopyKey: themes[themeIndex].copyKey,
      isJarZoomed,
      isShaking,
      shakeIterations,
      isShakeFlowBusy,
      isPhosphorUnlocked,
      selectTheme,
      finishShakeFlow,
      toggleJarZoom,
      triggerJarShake,
    }),
    [
      themeIndex,
      isJarZoomed,
      isShaking,
      shakeIterations,
      isShakeFlowBusy,
      isPhosphorUnlocked,
      selectTheme,
      finishShakeFlow,
      toggleJarZoom,
      triggerJarShake,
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
