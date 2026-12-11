import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "react-router-dom";
import type { ThemeName } from "../../data/portfolioData";
import { GIFT_POPUP_DURATION_MS, GIFT_POPUP_ENTER_MS, GIFT_POPUP_EXIT_MS } from "./giftTiming";

type GiftPopupPhase = "entering" | "visible" | "exiting" | "closed";

interface GiftPopupProps {
  message: string;
  theme: ThemeName;
}

export default function GiftPopup({ message, theme }: GiftPopupProps) {
  const { pathname } = useLocation();
  const [phase, setPhase] = useState<GiftPopupPhase>("entering");
  const phaseRef = useRef<GiftPopupPhase>("entering");
  const entryTimer = useRef<number | null>(null);
  const visibleTimer = useRef<number | null>(null);
  const exitTimer = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (entryTimer.current !== null) window.clearTimeout(entryTimer.current);
    if (visibleTimer.current !== null) window.clearTimeout(visibleTimer.current);
    if (exitTimer.current !== null) window.clearTimeout(exitTimer.current);
    entryTimer.current = null;
    visibleTimer.current = null;
    exitTimer.current = null;
  }, []);

  const beginExit = useCallback(() => {
    if (phaseRef.current === "closed" || phaseRef.current === "exiting") return;
    if (entryTimer.current !== null) window.clearTimeout(entryTimer.current);
    if (visibleTimer.current !== null) window.clearTimeout(visibleTimer.current);
    entryTimer.current = null;
    visibleTimer.current = null;
    phaseRef.current = "exiting";
    setPhase("exiting");
    exitTimer.current = window.setTimeout(() => {
      exitTimer.current = null;
      phaseRef.current = "closed";
      setPhase("closed");
    }, GIFT_POPUP_EXIT_MS);
  }, []);

  useEffect(() => {
    clearTimers();
    if (pathname !== "/projects") {
      phaseRef.current = "closed";
      setPhase("closed");
      return clearTimers;
    }

    phaseRef.current = "entering";
    setPhase("entering");
    entryTimer.current = window.setTimeout(() => {
      entryTimer.current = null;
      if (phaseRef.current !== "entering") return;
      phaseRef.current = "visible";
      setPhase("visible");
      visibleTimer.current = window.setTimeout(beginExit, GIFT_POPUP_DURATION_MS);
    }, GIFT_POPUP_ENTER_MS);

    return clearTimers;
  }, [beginExit, clearTimers, pathname]);

  if (pathname !== "/projects" || phase === "closed") return null;

  return createPortal(
    <div className="gift-popup-overlay" data-phase={phase} data-theme={theme}>
      <aside
        className="gift-popup"
        data-phase={phase}
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        <p>{message}</p>
        <button type="button" onClick={beginExit} aria-label="Close gift message">
          ×
        </button>
      </aside>
    </div>,
    document.body,
  );
}
