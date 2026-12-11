import { useThemeJar } from "../../context/ThemeJarContext";

interface FloatingJarBtnProps {
  isUnlocking?: boolean;
}

export default function FloatingJarBtn({
  isUnlocking = false,
}: FloatingJarBtnProps) {
  const { isJarZoomed, isShakeFlowBusy, toggleJarZoom } = useThemeJar();

  return (
    <button
      className={`floating-jar-btn${isUnlocking ? " floating-jar-btn--unlocking" : ""}`}
      type="button"
      onClick={toggleJarZoom}
      disabled={isShakeFlowBusy}
      aria-label={isJarZoomed ? "Return to the normal website view" : "View the website in a jar"}
      aria-pressed={isJarZoomed}
    >
      <svg aria-hidden="true" viewBox="0 0 32 32" fill="none">
        <path
          d="M12 4h8v3l2 2c1.3 1.3 2 3 2 4.8V25a3 3 0 0 1-3 3h-8a3 3 0 0 1-3-3V13.8c0-1.8.7-3.5 2-4.8l2-2V4Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M12 11h8M11 22h10" stroke="currentColor" strokeWidth="2" />
        <path
          d="M15 17c1.5-2 2.5-2 4 0M16 19h2"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    </button>
  );
}
