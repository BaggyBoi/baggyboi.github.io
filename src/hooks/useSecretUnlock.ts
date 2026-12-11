import { useCallback, useEffect, useRef, useState } from "react";

export const SECRET_GAME_SCORE_EVENT = "portfolio:game-score";
export const SECRET_THEME_UNLOCK_EVENT = "portfolio:phosphor-unlocked";
const storageKey = "secretThemeUnlocked";

function readUnlocked(): boolean {
  try {
    return window.localStorage.getItem(storageKey) === "true";
  } catch {
    return false;
  }
}

export default function useSecretUnlock() {
  const [isUnlocked, setIsUnlocked] = useState(readUnlocked);
  const unlockedRef = useRef(isUnlocked);
  unlockedRef.current = isUnlocked;

  const unlock = useCallback(() => {
    if (unlockedRef.current) return;
    unlockedRef.current = true;
    setIsUnlocked(true);
    try {
      window.localStorage.setItem(storageKey, "true");
    } catch {
      // The theme still unlocks for this visit when storage is unavailable.
    }
    window.dispatchEvent(new Event(SECRET_THEME_UNLOCK_EVENT));
  }, []);

  const clearUnlock = useCallback(() => {
    unlockedRef.current = false;
    setIsUnlocked(false);
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // The locked state still applies for this visit when storage is unavailable.
    }
  }, []);

  useEffect(() => {
    function handleGameScore(event: Event) {
      const score = (event as CustomEvent<unknown>).detail;
      if (typeof score === "number" && Number.isFinite(score) && score > 500) {
        unlock();
      }
    }

    function handleDevUnlock() {
      unlock();
    }

    window.addEventListener(SECRET_GAME_SCORE_EVENT, handleGameScore);
    window.addEventListener("portfolio:request-phosphor-unlock", handleDevUnlock);

    if (import.meta.env.DEV) {
      if (new URLSearchParams(window.location.search).get("unlock") === "phosphor") {
        unlock();
      }
      window.unlockPhosphorTheme = handleDevUnlock;
      window.clearPhosphorThemeUnlock = clearUnlock;
    }

    return () => {
      window.removeEventListener(SECRET_GAME_SCORE_EVENT, handleGameScore);
      window.removeEventListener("portfolio:request-phosphor-unlock", handleDevUnlock);
      if (import.meta.env.DEV) {
        delete window.unlockPhosphorTheme;
        delete window.clearPhosphorThemeUnlock;
      }
    };
  }, [clearUnlock, unlock]);

  return isUnlocked;
}
