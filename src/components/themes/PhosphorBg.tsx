import { useEffect, useRef } from "react";

const glyphs = "01アイウエオカキクケコサシスセソタチツテト";

export default function PhosphorBg() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    let width = 0;
    let height = 0;
    let columns = 0;
    let drops: number[] = [];
    let frame = 0;
    let animationFrame = 0;
    let hidden = document.hidden;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      columns = Math.ceil(width / 22);
      drops = Array.from({ length: columns }, () => Math.random() * -35);
      context.clearRect(0, 0, width, height);
    };

    const draw = () => {
      if (hidden || prefersReducedMotion) return;
      animationFrame = window.requestAnimationFrame(draw);
      if (++frame % 3 !== 0) return;
      context.fillStyle = "rgba(3, 10, 5, 0.12)";
      context.fillRect(0, 0, width, height);
      context.font = "16px monospace";
      context.fillStyle = "rgba(51, 255, 102, 0.20)";
      drops.forEach((drop, column) => {
        const glyph = glyphs[Math.floor(Math.random() * glyphs.length)];
        context.fillText(glyph, column * 22, drop * 22);
        if (drop * 22 > height && Math.random() > 0.985) drops[column] = 0;
        drops[column] += 0.22;
      });
    };

    const onVisibilityChange = () => {
      hidden = document.hidden;
      if (!hidden && !prefersReducedMotion) draw();
      else window.cancelAnimationFrame(animationFrame);
    };

    resize();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibilityChange);
    if (!hidden && !prefersReducedMotion) draw();

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return <canvas className="phosphor-bg" ref={canvasRef} aria-hidden="true" />;
}
