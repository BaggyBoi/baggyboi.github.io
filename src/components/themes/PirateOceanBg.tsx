import { useMemo } from "react";

interface SailingShip {
  id: number;
  y: number;
  width: number;
  duration: number;
  delay: number;
}

export default function PirateOceanBg() {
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

  return (
    <div className="pirate-ocean-bg" aria-hidden="true">
      <div className="pirate-ocean-surface" />
      <div className="pirate-ocean-wave pirate-ocean-wave-one" />
      <div className="pirate-ocean-wave pirate-ocean-wave-two" />
      <div className="pirate-ocean-wave pirate-ocean-wave-three" />
      {ships.map((ship) => (
        <svg
          key={ship.id}
          className="pirate-sailing-ship"
          viewBox="0 0 200 140"
          preserveAspectRatio="xMidYMid meet"
          style={{
            top: `${ship.y}%`,
            width: `${ship.width}px`,
            animationDuration: `${ship.duration}s`,
            animationDelay: `-${ship.delay}s`,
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
