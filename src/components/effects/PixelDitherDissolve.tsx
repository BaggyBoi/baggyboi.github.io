import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

export const PIXEL_DITHER_DURATION_MS = 480;

const CELL_SIZE = 12;
const BAYER_MATRIX = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
] as const;

function cellNoise(x: number, y: number) {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

function startDissolve(
  canvas: HTMLCanvasElement,
  context: CanvasRenderingContext2D,
) {
  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let frameId = 0;
  const startedAt = performance.now();

  function resizeCanvas() {
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.imageSmoothingEnabled = false;
  }

  function drawFrame(now: number) {
    const progress = Math.min(
      (now - startedAt) / PIXEL_DITHER_DURATION_MS,
      1,
    );
    const coverage = progress <= 0.5 ? progress * 2 : (1 - progress) * 2;
    const columns = Math.ceil(width / CELL_SIZE);
    const rows = Math.ceil(height / CELL_SIZE);
    const scatter = Math.sin(progress * Math.PI) * 3;

    context.clearRect(0, 0, width, height);
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const noise = cellNoise(column, row);
        const ordered = (BAYER_MATRIX[row % 4][column % 4] + 0.5) / 16;
        const threshold = ordered * 0.78 + noise * 0.22;

        if (threshold >= coverage) continue;

        const offsetX = Math.round((noise - 0.5) * scatter);
        const offsetY = Math.round((cellNoise(row, column) - 0.5) * scatter);
        context.globalAlpha = Math.min(
          1,
          0.82 + (coverage - threshold) * 1.8,
        );
        context.fillStyle =
          noise > 0.91
            ? "#e5ad5d"
            : noise > 0.67
              ? "#80634e"
              : noise > 0.4
                ? "#51445e"
                : "#17131f";
        context.fillRect(
          column * CELL_SIZE + offsetX,
          row * CELL_SIZE + offsetY,
          CELL_SIZE - 1,
          CELL_SIZE - 1,
        );
      }
    }

    context.globalAlpha = 1;
    if (progress < 1) {
      frameId = window.requestAnimationFrame(drawFrame);
    } else {
      context.clearRect(0, 0, width, height);
    }
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);
  frameId = window.requestAnimationFrame(drawFrame);

  return () => {
    window.cancelAnimationFrame(frameId);
    window.removeEventListener("resize", resizeCanvas);
    context.clearRect(0, 0, width, height);
  };
}

interface PixelDitherDissolveProps {
  active: boolean;
  run: number;
}

export default function PixelDitherDissolve({
  active,
  run,
}: PixelDitherDissolveProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext("2d", { alpha: true });
    if (!context) {
      console.error("Unable to create the fantasy page-transition canvas.");
      return;
    }

    return startDissolve(canvas, context);
  }, [active, run]);

  if (!active) return null;

  return createPortal(
    <canvas
      ref={canvasRef}
      className="fantasy-dither-canvas"
      aria-hidden="true"
    />,
    document.body,
  );
}
