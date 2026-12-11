import { useCallback, useEffect, useRef, useState } from "react";
import Typed from "typed.js";

interface PhosphorBootOverlayProps {
  onComplete: () => void;
}

export default function PhosphorBootOverlay({ onComplete }: PhosphorBootOverlayProps) {
  const typedTarget = useRef<HTMLSpanElement>(null);
  const completed = useRef(false);
  const [phase, setPhase] = useState<"typing" | "flash" | "fade">("typing");

  const finish = useCallback(() => {
    if (completed.current) return;
    completed.current = true;
    setPhase("fade");
    window.setTimeout(onComplete, 350);
  }, [onComplete]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onComplete();
      return;
    }
    if (!typedTarget.current) return;
    const typed = new Typed(typedTarget.current, {
      strings: ["SCORE > 500 DETECTED...^500\nDECRYPTING THEME...^500\nACCESS GRANTED_"],
      typeSpeed: 28,
      showCursor: false,
      onComplete: () => {
        setPhase("flash");
        window.setTimeout(finish, 280);
      },
    });
    return () => typed.destroy();
  }, [finish, onComplete]);

  useEffect(() => {
    const onKeyDown = () => finish();
    window.addEventListener("keydown", onKeyDown, { once: true });
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [finish]);

  return (
    <button
      className={`phosphor-boot phosphor-boot--${phase}`}
      type="button"
      onClick={finish}
      aria-label="Skip phosphor terminal boot sequence"
    >
      <span className="phosphor-boot__output" aria-live="polite">
        <span ref={typedTarget} />
        <span className="phosphor-boot__cursor" aria-hidden="true">█</span>
      </span>
      <span className="phosphor-boot__scan" aria-hidden="true" />
      <span className="phosphor-boot__skip">PRESS ANY KEY OR CLICK TO SKIP</span>
    </button>
  );
}
