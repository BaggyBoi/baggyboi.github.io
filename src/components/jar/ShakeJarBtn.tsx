import { useThemeJar } from "../../context/ThemeJarContext";

export default function ShakeJarBtn() {
  const { isShaking, shakePhase, triggerJarShake } = useThemeJar();

  return (
    <button
      className="shake-jar-btn"
      type="button"
      onClick={triggerJarShake}
      disabled={shakePhase !== "idle" && shakePhase !== "zoomed"}
      aria-busy={isShaking || shakePhase === "waiting"}
    >
      <span aria-hidden="true">✦</span>
      {isShaking ? "Shaking the Jar..." : "Shake the Jar"}
    </button>
  );
}
