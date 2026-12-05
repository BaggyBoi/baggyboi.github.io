import { useThemeJar } from "../../context/ThemeJarContext";

export default function ShakeJarBtn() {
  const { isShaking, triggerJarShake } = useThemeJar();

  return (
    <button
      className="shake-jar-btn"
      type="button"
      onClick={triggerJarShake}
      disabled={isShaking}
    >
      <span aria-hidden="true">✦</span>
      {isShaking ? "Shaking the Jar..." : "Shake the Jar"}
    </button>
  );
}
