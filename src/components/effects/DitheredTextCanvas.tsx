import { useEffect, useRef } from "react";

interface DitheredTextCanvasProps {
  text: string;
}

const bayerMatrix = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

export default function DitheredTextCanvas({ text }: DitheredTextCanvasProps) {
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    const output = canvas?.getContext("2d");
    if (!wrapper || !canvas || !output) {
      console.error("Could not create the child theme dithered text canvas.");
      return;
    }

    const source = document.createElement("canvas");
    const sourceContext = source.getContext("2d", { willReadFrequently: true });
    if (!sourceContext) {
      console.error("Could not create the dithered text source canvas.");
      return;
    }

    let frame = 0;
    let pointerX = -1;
    let pointerY = -1;
    let pointerActiveUntil = 0;
    let lastWidth = 0;

    const wrapText = (
      context: CanvasRenderingContext2D,
      words: string[],
      maxWidth: number,
    ) => {
      const lines: string[] = [];
      let line = "";

      for (const word of words) {
        const nextLine = line ? `${line} ${word}` : word;
        if (line && context.measureText(nextLine).width > maxWidth) {
          lines.push(line);
          line = word;
        } else {
          line = nextLine;
        }
      }

      if (line) lines.push(line);
      return lines;
    };

    const handlePointerMove = (event: PointerEvent) => {
      const bounds = wrapper.getBoundingClientRect();
      pointerX = event.clientX - bounds.left;
      pointerY = event.clientY - bounds.top;
      pointerActiveUntil = performance.now() + 1400;
    };

    const draw = (time: number) => {
      const bounds = wrapper.getBoundingClientRect();
      const width = Math.max(1, bounds.width);
      if (width !== lastWidth) {
        lastWidth = width;
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
        const fontSize = Math.max(30, Math.min(60, width * 0.105));
        const lineHeight = fontSize * 1.14;
        sourceContext.font = `700 ${fontSize}px "Gloria Hallelujah", "Patrick Hand", cursive`;
        const lines = wrapText(
          sourceContext,
          text.split(/\s+/),
          Math.max(1, width - fontSize * 0.25),
        );
        const height = Math.max(lineHeight, lines.length * lineHeight + 8);

        canvas.width = Math.ceil(width * pixelRatio);
        canvas.height = Math.ceil(height * pixelRatio);
        canvas.style.height = `${height}px`;
        source.width = canvas.width;
        source.height = canvas.height;

        sourceContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        sourceContext.clearRect(0, 0, width, height);
        sourceContext.font = `700 ${fontSize}px "Gloria Hallelujah", "Patrick Hand", cursive`;
        sourceContext.textBaseline = "top";
        sourceContext.fillStyle = "#55469c";
        sourceContext.shadowColor = "rgb(223 84 121 / 38%)";
        sourceContext.shadowBlur = 1.5;
        lines.forEach((line, index) => {
          sourceContext.fillText(line, 3, index * lineHeight, width - 6);
        });
        sourceContext.shadowBlur = 0;
      }

      output.clearRect(0, 0, canvas.width, canvas.height);
      const image = sourceContext.getImageData(
        0,
        0,
        source.width,
        source.height,
      );
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      // Keep the pixels compact and close enough together that the letters
      // read as solid shapes at the jar's normal viewing scale.
      const blockSize = Math.max(2, Math.round(3 * pixelRatio));
      const activePointer = time < pointerActiveUntil;
      const pointerPixelX = pointerX * pixelRatio;
      const pointerPixelY = pointerY * pixelRatio;

      for (let y = 0; y < source.height; y += blockSize) {
        for (let x = 0; x < source.width; x += blockSize) {
          let sampleX = x;
          let sampleY = y;
          let paintX = x;
          let paintY = y;

          if (activePointer) {
            const dx = x - pointerPixelX;
            const dy = y - pointerPixelY;
            const distance = Math.hypot(dx, dy);
            const radius = 145 * pixelRatio;
            if (distance < radius) {
              const falloff = 1 - distance / radius;
              const direction = distance > 0 ? 1 / distance : 0;
              const ripple =
                Math.sin(distance * 0.075 - time * 0.009) *
                falloff *
                9 *
                pixelRatio;
              sampleX += dx * direction * ripple;
              sampleY += dy * direction * ripple;
              paintX += (dx * direction * ripple) / 2;
              paintY += (dy * direction * ripple) / 2;
            }
          }

          const sampleColumn = Math.max(
            0,
            Math.min(source.width - 1, Math.round(sampleX)),
          );
          const sampleRow = Math.max(
            0,
            Math.min(source.height - 1, Math.round(sampleY)),
          );
          const alpha = image.data[(sampleRow * source.width + sampleColumn) * 4 + 3] / 255;
          const threshold =
            ((bayerMatrix[(y / blockSize) % 4][(x / blockSize) % 4] + 0.5) /
              16) *
              0.5;

          if (alpha > threshold) {
            output.fillStyle = "#55469c";
            output.fillRect(
              paintX,
              paintY,
              blockSize,
              blockSize,
            );
          }
        }
      }

      frame = requestAnimationFrame(draw);
    };

    const scheduleDraw = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    };
    const resizeObserver = new ResizeObserver(scheduleDraw);
    resizeObserver.observe(wrapper);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("resize", scheduleDraw);
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", scheduleDraw);
    };
  }, [text]);

  return (
    <span ref={wrapperRef} className="dithered-text-canvas" aria-hidden="true">
      <canvas ref={canvasRef} />
    </span>
  );
}
