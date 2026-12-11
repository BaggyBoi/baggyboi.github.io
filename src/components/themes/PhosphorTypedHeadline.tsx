import { useEffect, useRef } from "react";
import Typed from "typed.js";

interface PhosphorTypedHeadlineProps {
  text: string;
}

export default function PhosphorTypedHeadline({ text }: PhosphorTypedHeadlineProps) {
  const target = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (target.current) target.current.textContent = text;
      return;
    }
    if (!target.current) return;
    const typed = new Typed(target.current, {
      strings: [text],
      typeSpeed: 38,
      showCursor: true,
      cursorChar: "█",
      contentType: "html",
    });
    return () => typed.destroy();
  }, [text]);

  return <span className="phosphor-typed" ref={target} />;
}
