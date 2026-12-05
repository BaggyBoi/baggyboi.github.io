import { useEffect, useRef, useState } from "react";
import { leaderboardSchema } from "../../data/portfolioData";

const gamePath = `${import.meta.env.BASE_URL}game/index.html`;

export default function GameShowcase() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameInstance, setGameInstance] = useState(0);
  const [lastScore, setLastScore] = useState<number | null>(null);
  const gameFrame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    function handleGameMessage(event: MessageEvent) {
      if (
        event.origin !== window.location.origin ||
        event.source !== gameFrame.current?.contentWindow ||
        typeof event.data !== "string"
      ) {
        return;
      }

      const match = /^fruit-collector-final-score:(\d+)$/.exec(event.data);
      if (match) {
        setLastScore(Number(match[1]));
      }
    }

    window.addEventListener("message", handleGameMessage);
    return () => window.removeEventListener("message", handleGameMessage);
  }, []);

  return (
    <section className="game-showcase" aria-labelledby="game-title">
      <div className="game-showcase-main">
        <div className="game-showcase-copy">
          <p className="eyebrow">Project 04 · playable build</p>
          <h2 id="game-title">Fruit Collector</h2>
          <p>
            Catch fruit with the basket, collect points, and steer clear of the
            bombs. Use the ← and → keys after the game loads.
          </p>
          {lastScore !== null && (
            <p className="last-score" role="status">
              Last run: <strong>{lastScore} points</strong>
            </p>
          )}
          <button
            className="button button-dark game-launch"
            onClick={() => {
              setIsPlaying(true);
              setGameInstance((instance) => instance + 1);
            }}
            type="button"
          >
            {isPlaying ? "Reload game" : "Play Fruit Collector"}
          </button>
        </div>
        {isPlaying ? (
          <iframe
            className="game-frame"
            key={gameInstance}
            ref={gameFrame}
            src={gamePath}
            title="Play the Fruit Collector game"
            allow="fullscreen"
          />
        ) : (
          <div
            className="game-preview"
            style={{
              backgroundImage: `linear-gradient(180deg, rgb(255 255 255 / 16%), transparent), url("${import.meta.env.BASE_URL}images/fruit-collector/bg.png")`,
            }}
            aria-label="Fruit Collector game preview"
          >
            <img src="./images/fruit-collector/apple.png" alt="" />
            <img src="./images/fruit-collector/grapes.png" alt="" />
            <img src="./images/fruit-collector/basket.png" alt="" />
            <span>SPACE TO START</span>
          </div>
        )}
      </div>
      <aside className="leaderboard-card" aria-labelledby="leaderboard-title">
        <div className="leaderboard-heading">
          <span className="leaderboard-icon" aria-hidden="true">
            ★
          </span>
          <div>
            <p className="eyebrow">Supabase · planned</p>
            <h3 id="leaderboard-title">Top 5 scores</h3>
          </div>
        </div>
        <ol className="leaderboard-list">
          {Array.from({ length: 5 }, (_, index) => (
            <li key={index}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <span>Waiting for a player</span>
              <span>—</span>
            </li>
          ))}
        </ol>
        <p className="leaderboard-note">
          This panel is ready for{" "}
          <code>public.{leaderboardSchema.table}</code>. Live score loading
          and submissions can be connected when the Supabase project is
          configured.
        </p>
      </aside>
    </section>
  );
}
