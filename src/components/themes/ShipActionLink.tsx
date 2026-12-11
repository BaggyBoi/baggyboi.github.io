import { useRef, useState, type AnimationEvent, type MouseEvent, type ReactNode } from "react";
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useNavigate, type LinkProps } from "react-router-dom";
import { useThemeJar } from "../../context/ThemeJarContext";

interface ShipActionLinkProps extends Omit<LinkProps, "children" | "className"> {
  children: ReactNode;
  className?: string;
}

interface PendingNavigation {
  shipExited: boolean;
  corkPopped: boolean;
}

export default function ShipActionLink({
  children,
  className = "",
  to,
  ...linkProps
}: ShipActionLinkProps) {
  const { currentTheme } = useThemeJar();
  const location = useLocation();
  const navigate = useNavigate();
  const [isLaunching, setIsLaunching] = useState(false);
  const [isCorkPopping, setIsCorkPopping] = useState(false);
  const [isTerminalRunning, setIsTerminalRunning] = useState(false);
  const terminalTimer = useRef<number | null>(null);
  const pendingNavigation = useRef<PendingNavigation | null>(null);
  const isPirate = currentTheme === "Pirate";
  const isPhosphor = currentTheme === "Phosphor";
  const popsCork =
    isPirate && location.pathname === "/" && to === "/projects";

  const finishNavigation = () => {
    const pending = pendingNavigation.current;
    if (pending?.shipExited && pending.corkPopped) {
      pendingNavigation.current = null;
      setIsLaunching(false);
      setIsCorkPopping(false);
      navigate(to);
    }
  };

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (isPhosphor) {
      if (
        event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey
      ) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      event.preventDefault();
      if (terminalTimer.current !== null) return;
      setIsTerminalRunning(true);
      terminalTimer.current = window.setTimeout(() => {
        navigate(to);
        setIsTerminalRunning(false);
        terminalTimer.current = null;
      }, 420);
      return;
    }
    if (!isPirate) return;
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    event.preventDefault();
    if (pendingNavigation.current) return;

    pendingNavigation.current = {
      shipExited: false,
      corkPopped: !popsCork,
    };
    setIsLaunching(true);
    setIsCorkPopping(popsCork);
  };

  useEffect(() => () => {
    if (terminalTimer.current !== null) window.clearTimeout(terminalTimer.current);
  }, []);

  const handleShipAnimationEnd = (
    event: AnimationEvent<HTMLAnchorElement>,
  ) => {
    if (event.animationName !== "pirate-ship-launch") return;
    if (pendingNavigation.current) {
      pendingNavigation.current.shipExited = true;
      finishNavigation();
    }
  };

  const handleCorkAnimationEnd = (event: AnimationEvent<HTMLDivElement>) => {
    if (event.animationName !== "pirate-cork-unscrew") return;
    if (pendingNavigation.current) {
      pendingNavigation.current.corkPopped = true;
      finishNavigation();
    }
  };

  return (
    <>
      <Link
        {...linkProps}
        to={to}
        className={
          isPhosphor
            ? `${className} phosphor-command${isTerminalRunning ? " phosphor-command--running" : ""}`
            : isPirate
            ? `${className} pirate-ship-link${isLaunching ? " pirate-ship-link-launching" : ""}`
            : className
        }
        onClick={handleClick}
        onAnimationEnd={handleShipAnimationEnd}
      >
        {isPhosphor && <span className="phosphor-command__prefix" aria-hidden="true">&gt;</span>}
        {isPhosphor
          ? isTerminalRunning ? `$ ${to === "/projects" ? "RUN projects.exe" : "RUN about.exe"}_` : `[ RUN ${to === "/projects" ? "projects.exe" : "about.exe"} ]`
          : !isPirate && children}
        {isPirate && (
          <svg
            className="pirate-ship-link-icon"
            viewBox="0 0 140 70"
            aria-hidden="true"
          >
            <path
              d="M12 43h116l-16 17c-23 8-63 8-85 0L12 43Z"
              fill="#653b22"
              stroke="#3b2418"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <path
              d="M67 8v38M91 15v31"
              stroke="#583a23"
              strokeWidth="4"
            />
            <path
              d="M63 14 39 40h26V14Zm31 5 26 21H94V19Z"
              fill="#f1e0bb"
              stroke="#72583a"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M65 16 43 39m51-18 23 19"
              fill="none"
              stroke="#9e8965"
              strokeWidth="1.5"
            />
            <path d="M16 65h104" stroke="#739496" strokeWidth="3" />
          </svg>
        )}
        {isPirate && <span className="pirate-ship-link-label">{children}</span>}
      </Link>
      {isCorkPopping &&
        createPortal(
          <div
            className="pirate-cork-transition"
            aria-hidden="true"
            onAnimationEnd={handleCorkAnimationEnd}
          >
            <svg viewBox="0 0 120 150">
              <defs>
                <linearGradient id="pirate-cork-shade" x1="0" x2="1">
                  <stop offset="0" stopColor="#78502e" />
                  <stop offset=".45" stopColor="#c3975e" />
                  <stop offset="1" stopColor="#754b2d" />
                </linearGradient>
              </defs>
              <path
                d="M22 18c0-9 76-9 76 0v92c0 12-17 23-38 23s-38-11-38-23V18Z"
                fill="url(#pirate-cork-shade)"
                stroke="#593820"
                strokeWidth="6"
              />
              <path
                d="M37 25v79m17-80v87m17-87v87"
                stroke="#f0d09a"
                strokeOpacity=".45"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <ellipse
                cx="60"
                cy="18"
                rx="38"
                ry="12"
                fill="#d0a873"
                stroke="#593820"
                strokeWidth="5"
              />
              <path
                d="M35 17c14-7 36-7 50 0"
                fill="none"
                stroke="#f2d9ad"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
          </div>,
          document.body,
        )}
    </>
  );
}
