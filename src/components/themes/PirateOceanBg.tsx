import { useEffect, useMemo, useRef, useState } from "react";

interface SailingShip {
  id: number;
  y: number;
  width: number;
  duration: number;
  delay: number;
}

export default function PirateOceanBg() {
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [ripples, setRipples] = useState<Array<{ id: number; x: number; y: number }>>([]);
  const [pickedShip, setPickedShip] = useState<number | null>(null);
  const [droppedShips, setDroppedShips] = useState<Record<number, { x: number; y: number }>>({});
  const nextRippleId = useRef(0);
  const lastRipplePoint = useRef<{ x: number; y: number } | null>(null);
  const pickedShipRef = useRef<number | null>(null);
  const ships = useMemo<SailingShip[]>(
    () =>
      Array.from({ length: 5 }, (_, id) => ({
        id,
        y: 12 + Math.random() * 74,
        width: 120 + Math.random() * 70,
        duration: 34 + Math.random() * 34,
        delay: Math.random() * 50,
      })),
    [],
  );

  useEffect(() => {
    const trackPointer = (event: PointerEvent) => {
      const point = { x: event.clientX, y: event.clientY };
      if (pickedShipRef.current !== null) setPointer(point);
      const previous = lastRipplePoint.current;
      if (previous && Math.hypot(point.x - previous.x, point.y - previous.y) < 28) return;

      lastRipplePoint.current = point;
      const id = nextRippleId.current++;
      setRipples((current) => [...current.slice(-15), { id, ...point }]);
    };

    window.addEventListener("pointermove", trackPointer, { passive: true });
    return () => window.removeEventListener("pointermove", trackPointer);
  }, []);

  const toggleShip = (shipId: number, x: number, y: number) => {
    if (pickedShip === shipId) {
      setDroppedShips((current) => ({ ...current, [shipId]: { x, y } }));
      pickedShipRef.current = null;
      setPickedShip(null);
      return;
    }
    setDroppedShips((current) => {
      const next = { ...current };
      delete next[shipId];
      return next;
    });
    setPointer({ x, y });
    pickedShipRef.current = shipId;
    setPickedShip(shipId);
  };

  return (
    <div className="pirate-ocean-bg">
      <div className="pirate-ocean-surface" aria-hidden="true" />
      <div className="pirate-ocean-wave pirate-ocean-wave-one" aria-hidden="true" />
      <div className="pirate-ocean-wave pirate-ocean-wave-two" aria-hidden="true" />
      <div className="pirate-ocean-wave pirate-ocean-wave-three" aria-hidden="true" />
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          className="pirate-pointer-ripple"
          aria-hidden="true"
          style={{ left: ripple.x, top: ripple.y }}
          onAnimationEnd={() => setRipples((current) => current.filter((item) => item.id !== ripple.id))}
        />
      ))}
      {ships.map((ship) => (
        <svg
          key={ship.id}
          className={`pirate-sailing-ship${pickedShip === ship.id ? " pirate-sailing-ship-picked" : ""}${droppedShips[ship.id] ? " pirate-sailing-ship-dropped" : ""}`}
          viewBox="0 0 200 140"
          preserveAspectRatio="xMidYMid meet"
          role="button"
          tabIndex={0}
          aria-label={`${pickedShip === ship.id ? "Drop" : "Pick up"} ship ${ship.id + 1}`}
          onClick={(event) => {
            event.stopPropagation();
            toggleShip(ship.id, event.clientX, event.clientY);
          }}
          onKeyDown={(event) => {
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            const bounds = event.currentTarget.getBoundingClientRect();
            toggleShip(ship.id, bounds.left + bounds.width / 2, bounds.top + bounds.height / 2);
          }}
          style={{
            width: `${ship.width}px`,
            animationDuration: `${ship.duration}s`,
            animationDelay: `-${ship.delay}s`,
            ...(pickedShip === ship.id
              ? { position: "fixed", left: pointer.x - ship.width / 2, top: pointer.y - ship.width * 0.35, animation: "none", zIndex: 3 }
              : droppedShips[ship.id]
                ? { position: "fixed", left: droppedShips[ship.id].x - ship.width / 2, top: droppedShips[ship.id].y - ship.width * 0.35, animation: "none", zIndex: 2 }
                : { top: `${ship.y}%` }),
          }}
        >
          <defs>
            <linearGradient
              id={`pirate-hull-${ship.id}`}
              x1="0"
              x2="0"
              y1="0"
              y2="1"
            >
              <stop offset="0" stopColor="#9b5b2c" />
              <stop offset=".48" stopColor="#63381f" />
              <stop offset="1" stopColor="#321d17" />
            </linearGradient>
            <linearGradient
              id={`pirate-sail-${ship.id}`}
              x1="0"
              x2="1"
              y1="0"
              y2="1"
            >
              <stop offset="0" stopColor="#f4e3ba" />
              <stop offset="1" stopColor="#b9a17a" />
            </linearGradient>
            <pattern
              id={`pirate-canvas-${ship.id}`}
              width="16"
              height="16"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M0 4h16M0 12h16"
                stroke="#735d43"
                strokeOpacity=".22"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <path
            d="M24 91h154l-19 25c-31 16-87 16-116 0L24 91Z"
            fill={`url(#pirate-hull-${ship.id})`}
            stroke="#2b1c16"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <path
            d="M37 99h126m-114 11c27 11 76 12 103 0"
            fill="none"
            stroke="#c28a4f"
            strokeOpacity=".8"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M81 22v71m51-82v82"
            fill="none"
            stroke="#513221"
            strokeWidth="5"
          />
          <path
            d="M76 30 42 79h36V30Zm11 8 39 40H87V38Zm50-18 37 53h-36V20Z"
            fill={`url(#pirate-sail-${ship.id})`}
            stroke="#6b5338"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M76 30 42 79h36V30Zm11 8 39 40H87V38Zm50-18 37 53h-36V20Z"
            fill={`url(#pirate-canvas-${ship.id})`}
            opacity=".75"
          />
          <path
            d="m81 24-32 56m34-39 42 41m8-59 39 57"
            fill="none"
            stroke="#dfc99e"
            strokeOpacity=".8"
            strokeWidth="1.5"
          />
          <path
            d="M126 10h18l-9 12-9-4z"
            fill="#a3412b"
            stroke="#4b2b1c"
            strokeWidth="2"
          />
          <path
            className="pirate-ship-wake"
            d="M31 126c25-7 48-7 68 0s43 7 70 0"
            fill="none"
            stroke="#a8d1cf"
            strokeOpacity=".5"
            strokeWidth="3"
          />
        </svg>
      ))}
    </div>
  );
}
