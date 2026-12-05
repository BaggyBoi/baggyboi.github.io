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

const themes = [
  { label: "Pirate", copyKey: "pirate" },
  { label: "Child", copyKey: "child" },
  { label: "Cyberpunk", copyKey: "cyberpunk" },
  { label: "Fantasy", copyKey: "fantasy" },
] as const satisfies readonly { label: string; copyKey: ThemeName }[];

interface ThemeJarContextValue {
  themeIndex: number;
  currentTheme: string;
  themeCopyKey: ThemeName;
  isJarZoomed: boolean;
  isShaking: boolean;
  shakeIterations: number;
  toggleJarZoom: () => void;
  triggerJarShake: () => void;
}

const ThemeJarContext = createContext<ThemeJarContextValue | null>(null);

export function ThemeJarProvider({ children }: PropsWithChildren) {
  const [themeIndex, setThemeIndex] = useState(0);
  const [isJarZoomed, setIsJarZoomed] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const [shakeIterations, setShakeIterations] = useState(0);
  const shakeTimeout = useRef<number | null>(null);

  const triggerJarShake = useCallback(() => {
    if (shakeTimeout.current !== null) return;

    const iterations = Math.floor(Math.random() * 4) + 2;
    setShakeIterations(iterations);
    setIsShaking(true);
    shakeTimeout.current = window.setTimeout(() => {
      setThemeIndex((previousIndex) => (previousIndex + 1) % themes.length);
      setIsShaking(false);
      shakeTimeout.current = null;
    }, iterations * 500);
  }, []);

  const toggleJarZoom = useCallback(() => {
    setIsJarZoomed((zoomed) => !zoomed);
  }, []);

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
      toggleJarZoom,
      triggerJarShake,
    }),
    [
      themeIndex,
      isJarZoomed,
      isShaking,
      shakeIterations,
      toggleJarZoom,
      triggerJarShake,
    ],
  );

  return (
    <ThemeJarContext.Provider value={value}>
      {children}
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
