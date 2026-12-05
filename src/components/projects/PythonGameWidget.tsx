import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { leaderboardSchema } from "../../data/portfolioData";
import { getSupabaseClient, isSupabaseConfigured } from "../../lib/supabaseClient";

const gameRepositoryUrl = "https://github.com/BaggyBoi/low-effort-python-game-2";
const playerIdStorageKey = "low-effort-python-game-2-player-id";
const localScoresStorageKey = "low-effort-python-game-2-scores";
const gameAssetBase = `${import.meta.env.BASE_URL}images/low-effort-python-game-2/`;

type GameItemKind = "apple" | "grapes" | "melon" | "bomb";

interface LeaderboardEntry {
  player_id?: string;
  username: string;
  score: number;
  achieved_at: string;
}

interface FallingItem {
  kind: GameItemKind;
  x: number;
  y: number;
  speed: number;
}

interface GameCanvasProps {
  onGameOver: (score: number) => void;
  onScoreChange: (score: number) => void;
}

function isLeaderboardEntry(value: unknown): value is LeaderboardEntry {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const entry = value as Record<string, unknown>;
  return (
    (entry.player_id === undefined || typeof entry.player_id === "string") &&
    typeof entry.username === "string" &&
    entry.username.trim().length >= 1 &&
    entry.username.trim().length <= 24 &&
    typeof entry.score === "number" &&
    Number.isInteger(entry.score) &&
    entry.score >= 1 &&
    entry.score <= 1_000_000 &&
    typeof entry.achieved_at === "string" &&
    !Number.isNaN(Date.parse(entry.achieved_at))
  );
}

function readLocalScores(): LeaderboardEntry[] {
  const rawScores = window.localStorage.getItem(localScoresStorageKey);
  if (!rawScores) {
    return [];
  }

  const parsedScores: unknown = JSON.parse(rawScores);
  if (!Array.isArray(parsedScores) || !parsedScores.every(isLeaderboardEntry)) {
    throw new Error("Saved local scores are invalid. Clear this site's saved scores and try again.");
  }

  return parsedScores;
}

function sortScores(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  return [...entries]
    .sort(
      (first, second) =>
        second.score - first.score ||
        Date.parse(first.achieved_at) - Date.parse(second.achieved_at),
    )
    .slice(0, 5);
}

function getPlayerId(): { id: string; warning: string | null } {
  try {
    const savedId = window.localStorage.getItem(playerIdStorageKey);
    if (savedId && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(savedId)) {
      return { id: savedId, warning: null };
    }

    const id = window.crypto.randomUUID();
    window.localStorage.setItem(playerIdStorageKey, id);
    return { id, warning: null };
  } catch {
    return {
      id: window.crypto.randomUUID(),
      warning: "This browser cannot save your player ID, so a later score may appear as a new player.",
    };
  }
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "An unexpected error occurred.";
}

function formatScoreDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  const datePart = new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
  const timePart = new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
  return `${datePart} — ${timePart}`;
}

function FallingFruitGame({ onGameOver, onScoreChange }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onGameOverRef = useRef(onGameOver);
  const onScoreChangeRef = useRef(onScoreChange);
  const [gameError, setGameError] = useState<string | null>(null);

  onGameOverRef.current = onGameOver;
  onScoreChangeRef.current = onScoreChange;

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) {
      setGameError("This browser could not create the game canvas.");
      return;
    }

    let disposed = false;
    let frameId = 0;
    let loadedFont: FontFace | null = null;
    let removeKeyboardListeners: (() => void) | null = null;
    let removePointerListener: (() => void) | null = null;
    const imageBase = gameAssetBase;
    const loadImage = (source: string) =>
      new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error(`Could not load game asset: ${source}`));
        image.src = source;
      });

    setGameError(null);
    void Promise.all([
      loadImage(`${imageBase}bg.png`),
      loadImage(`${imageBase}basket.png`),
      loadImage(`${imageBase}apple.png`),
      loadImage(`${imageBase}grapes.png`),
      loadImage(`${imageBase}melon.png`),
      loadImage(`${imageBase}bomb.png`),
      new FontFace("LowEffortGamePixel", `url("${imageBase}PixelFont.ttf")`).load(),
    ])
      .then(([background, basket, apple, grapes, melon, bomb, pixelFont]) => {
        if (disposed) {
          return;
        }

        document.fonts.add(pixelFont);
        loadedFont = pixelFont;
        const images: Record<GameItemKind | "background" | "basket", HTMLImageElement> = {
          background,
          basket,
          apple,
          grapes,
          melon,
          bomb,
        };
        const canvasWidth = 1280;
        const canvasHeight = 760;
        const keysDown = new Set<string>();
        const items: FallingItem[] = [];
        let basketX = canvasWidth / 2;
        let pointerX: number | null = null;
        let score = 0;
        let lastFrameTime = performance.now();
        let fruitSpawnTime = 0;
        let bombSpawnTime = 0;
        let nextBombTime = 4 + Math.random() * 6;
        let gameRunning = true;

        canvas.width = canvasWidth;
        canvas.height = canvasHeight;

        const handleKeyDown = (event: KeyboardEvent) => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            keysDown.add(event.key);
          }
        };
        const handleKeyUp = (event: KeyboardEvent) => keysDown.delete(event.key);
        const handlePointerMove = (event: PointerEvent) => {
          const bounds = canvas.getBoundingClientRect();
          pointerX = ((event.clientX - bounds.left) / bounds.width) * canvasWidth;
        };

        window.addEventListener("keydown", handleKeyDown);
        window.addEventListener("keyup", handleKeyUp);
        canvas.addEventListener("pointermove", handlePointerMove);
        removeKeyboardListeners = () => {
          window.removeEventListener("keydown", handleKeyDown);
          window.removeEventListener("keyup", handleKeyUp);
        };
        removePointerListener = () => {
          canvas.removeEventListener("pointermove", handlePointerMove);
        };

        const spawnFruit = () => {
          const random = Math.random();
          const kind: GameItemKind =
            random < 0.68 ? "apple" : random < 0.92 ? "grapes" : "melon";
          items.push({
            kind,
            x: 45 + Math.random() * (canvasWidth - 90),
            y: -30,
            speed: kind === "melon" ? 390 : 340,
          });
        };

        const finishGame = () => {
          gameRunning = false;
          onGameOverRef.current(score);
        };

        const drawFrame = (time: number) => {
          if (!gameRunning || disposed) {
            return;
          }

          const delta = Math.min((time - lastFrameTime) / 1000, 0.05);
          lastFrameTime = time;
          fruitSpawnTime += delta;
          bombSpawnTime += delta;

          if (keysDown.has("ArrowLeft")) {
            basketX -= 520 * delta;
          }
          if (keysDown.has("ArrowRight")) {
            basketX += 520 * delta;
          }
          if (pointerX !== null) {
            basketX = pointerX;
          }

          const basketHalfWidth = images.basket.width / 2;
          basketX = Math.max(basketHalfWidth, Math.min(canvasWidth - basketHalfWidth, basketX));

          if (fruitSpawnTime >= 0.72) {
            fruitSpawnTime = 0;
            spawnFruit();
          }
          if (bombSpawnTime >= nextBombTime) {
            bombSpawnTime = 0;
            nextBombTime = 4 + Math.random() * 6;
            items.push({
              kind: "bomb",
              x: 45 + Math.random() * (canvasWidth - 90),
              y: -30,
              speed: 350,
            });
          }

          const basketTop = 650 - images.basket.height / 2;
          const basketBottom = 650 + images.basket.height / 2;
          const basketLeft = basketX - basketHalfWidth;
          const basketRight = basketX + basketHalfWidth;

          for (let index = items.length - 1; index >= 0; index -= 1) {
            const item = items[index];
            const image = images[item.kind];
            item.y += item.speed * delta;

            const itemLeft = item.x - image.width / 2;
            const itemRight = item.x + image.width / 2;
            const itemTop = item.y - image.height / 2;
            const itemBottom = item.y + image.height / 2;
            const overlapsBasket =
              itemRight > basketLeft &&
              itemLeft < basketRight &&
              itemBottom > basketTop &&
              itemTop < basketBottom;

            if (overlapsBasket) {
              if (item.kind === "bomb") {
                finishGame();
                return;
              }

              score += item.kind === "apple" ? 10 : item.kind === "grapes" ? 50 : 250;
              onScoreChangeRef.current(score);
              items.splice(index, 1);
            } else if (item.y - image.height / 2 > canvasHeight) {
              items.splice(index, 1);
            }
          }

          context.clearRect(0, 0, canvasWidth, canvasHeight);
          context.drawImage(images.background, 0, 0, canvasWidth, canvasHeight);
          for (const item of items) {
            const image = images[item.kind];
            context.drawImage(image, item.x - image.width / 2, item.y - image.height / 2);
          }
          context.drawImage(
            images.basket,
            basketX - basketHalfWidth,
            650 - images.basket.height / 2,
          );
          context.fillStyle = "#111";
          context.font = "32px LowEffortGamePixel, monospace";
          context.fillText(`Score: ${score}`, 28, 48);

          frameId = window.requestAnimationFrame(drawFrame);
        };

        frameId = window.requestAnimationFrame(drawFrame);
      })
      .catch((error: unknown) => {
        if (!disposed) {
          setGameError(getErrorMessage(error));
        }
      });

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      removeKeyboardListeners?.();
      removePointerListener?.();
      if (loadedFont) {
        document.fonts.delete(loadedFont);
      }
    };
  }, []);

  return (
    <div className="game-frame">
      {gameError ? (
        <p className="game-error" role="alert">
          {gameError}
        </p>
      ) : (
        <canvas
          ref={canvasRef}
          className="game-canvas"
          role="img"
          tabIndex={0}
          aria-label="Low-Effort Python Game 2 mini-game. Use the left and right arrow keys or move your pointer to catch falling fruit and avoid bombs."
        />
      )}
      <p className="game-control-hint">Move with ← → or guide the basket with your pointer.</p>
    </div>
  );
}

export default function PythonGameWidget() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameInstance, setGameInstance] = useState(0);
  const [currentScore, setCurrentScore] = useState(0);
  const [finalScore, setFinalScore] = useState<number | null>(null);
  const [playerName, setPlayerName] = useState("");
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [leaderboardError, setLeaderboardError] = useState<string | null>(null);
  const [submissionMessage, setSubmissionMessage] = useState<string | null>(null);
  const [submissionError, setSubmissionError] = useState(false);

  const loadLeaderboard = useCallback(async (): Promise<string | null> => {
    setIsLoading(true);
    setLeaderboardError(null);

    try {
      const client = await getSupabaseClient();
      if (client) {
        const { data, error } = await client
          .from(leaderboardSchema.table)
          .select("username, score, achieved_at")
          .order("score", { ascending: false })
          .order("achieved_at", { ascending: true })
          .limit(5);

        if (error) {
          throw new Error(error.message);
        }
        if (!Array.isArray(data) || !data.every(isLeaderboardEntry)) {
          throw new Error("Supabase returned leaderboard data in an unexpected format.");
        }

        setLeaderboard(data);
        return null;
      }

      setLeaderboard(sortScores(readLocalScores()));
      return null;
    } catch (error) {
      const message = getErrorMessage(error);
      setLeaderboardError(message);
      return message;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadLeaderboard();
  }, [loadLeaderboard]);

  async function handleScoreSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const username = playerName.trim();
    if (username.length < 1 || username.length > 20) {
      setSubmissionError(true);
      setSubmissionMessage("Enter a name between 1 and 20 characters.");
      return;
    }
    if (finalScore === null || finalScore < 1 || finalScore > 1_000_000) {
      setSubmissionError(true);
      setSubmissionMessage("Only scores from 1 to 1,000,000 can be submitted.");
      return;
    }

    setIsSubmitting(true);
    setSubmissionError(false);
    setSubmissionMessage(null);

    const identity = getPlayerId();
    if (identity.warning) {
      setSubmissionMessage(identity.warning);
    }

    try {
      const client = await getSupabaseClient();
      if (client) {
        const { error } = await client.rpc(leaderboardSchema.submitFunction, {
          p_player_id: identity.id,
          p_username: username,
          p_score: finalScore,
        });

        if (error) {
          throw new Error(error.message);
        }

        setHasSubmitted(true);
        const refreshError = await loadLeaderboard();
        setSubmissionMessage(
          refreshError
            ? "Score submitted, but the leaderboard could not be refreshed."
            : identity.warning ?? "Score submitted to the live leaderboard.",
        );
        return;
      }

      const localScores = readLocalScores();
      const existingScore = localScores.find((entry) => entry.player_id === identity.id);
      const now = new Date().toISOString();
      const updatedEntry: LeaderboardEntry = {
        player_id: identity.id,
        username,
        score: Math.max(existingScore?.score ?? 0, finalScore),
        achieved_at:
          existingScore && existingScore.score >= finalScore
            ? existingScore.achieved_at
            : now,
      };
      const updatedScores = [
        ...localScores.filter((entry) => entry.player_id !== identity.id),
        updatedEntry,
      ];
      window.localStorage.setItem(localScoresStorageKey, JSON.stringify(updatedScores));
      setLeaderboard(sortScores(updatedScores));
      setHasSubmitted(true);
      setSubmissionMessage("Score saved on this browser only; configure Supabase to share scores.");
    } catch (error) {
      setSubmissionError(true);
      setSubmissionMessage(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="game-showcase" aria-labelledby="game-title">
      <div className="game-showcase-main">
        <div className="game-showcase-copy">
          <p className="eyebrow">Project 04 · playable browser version</p>
          <h2 id="game-title">Low-Effort Python Game 2</h2>
          <p>
            Catch apples, grapes, and melons for points. Avoid the bombs. This
            browser mini-version follows the gameplay of the Python project.
          </p>
          {isPlaying && (
            <p className="last-score" role="status">
              Current run: <strong>{currentScore} points</strong>
            </p>
          )}
          {finalScore !== null && !isPlaying && (
            <p className="last-score" role="status">
              Last run: <strong>{finalScore} points</strong>
            </p>
          )}
          <button
            className="button button-dark game-launch"
            onClick={() => {
              setFinalScore(null);
              setCurrentScore(0);
              setHasSubmitted(false);
              setSubmissionMessage(null);
              setIsPlaying(true);
              setGameInstance((instance) => instance + 1);
            }}
            type="button"
          >
            {isPlaying ? "Restart game" : "Play the game"}
          </button>
          <a
            className="github-link game-repository-link"
            href={gameRepositoryUrl}
            target="_blank"
            rel="noreferrer"
          >
            View Python source on GitHub
          </a>
        </div>
        {isPlaying ? (
          <FallingFruitGame
            key={gameInstance}
            onGameOver={(score) => {
              setCurrentScore(score);
              setFinalScore(score);
              setIsPlaying(false);
            }}
            onScoreChange={setCurrentScore}
          />
        ) : (
          <div
            className="game-preview"
            style={{
              backgroundImage: `linear-gradient(180deg, rgb(255 255 255 / 16%), transparent), url("${gameAssetBase}bg.png")`,
            }}
            aria-label="Fruit collecting game preview"
          >
            <img src={`${gameAssetBase}apple.png`} alt="" />
            <img src={`${gameAssetBase}grapes.png`} alt="" />
            <img src={`${gameAssetBase}basket.png`} alt="" />
            <span>READY TO PLAY</span>
          </div>
        )}
      </div>

      <aside className="leaderboard-card" aria-labelledby="leaderboard-title">
        <div className="leaderboard-heading">
          <span className="leaderboard-icon" aria-hidden="true">
            ★
          </span>
          <div>
            <p className="eyebrow">
              {isSupabaseConfigured ? "Supabase · live" : "Local fallback"}
            </p>
            <h3 id="leaderboard-title">Top 5 scores</h3>
          </div>
        </div>

        {finalScore !== null && finalScore > 0 && !hasSubmitted && (
          <form className="score-submit-form" onSubmit={handleScoreSubmit}>
            <label htmlFor="score-player-name">Your name (1–20 characters)</label>
            <input
              id="score-player-name"
              className="score-player-name"
              autoComplete="nickname"
              maxLength={20}
              onChange={(event) => setPlayerName(event.target.value)}
              required
              value={playerName}
            />
            <button
              className="button button-dark score-submit-button"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? "Submitting…" : `Submit ${finalScore} points`}
            </button>
          </form>
        )}

        {submissionMessage && (
          <p
            className={`score-feedback${submissionError ? " score-feedback-error" : ""}`}
            role={submissionError ? "alert" : "status"}
          >
            {submissionMessage}
          </p>
        )}

        {leaderboardError && (
          <p className="leaderboard-error" role="alert">
            Could not load scores: {leaderboardError}
          </p>
        )}

        <ol className="leaderboard-list" aria-live="polite">
          {isLoading ? (
            <li className="leaderboard-empty">Loading scores…</li>
          ) : leaderboard.length === 0 ? (
            <li className="leaderboard-empty">No scores yet. Be the first!</li>
          ) : (
            leaderboard.map((entry, index) => (
              <li key={`${entry.player_id ?? entry.username}-${index}`}>
                <span className="leaderboard-rank">#{index + 1}</span>
                <span className="leaderboard-name">{entry.username}</span>
                <strong className="leaderboard-score">{entry.score}</strong>
                <time className="leaderboard-date" dateTime={entry.achieved_at}>
                  {formatScoreDate(entry.achieved_at)}
                </time>
              </li>
            ))
          )}
        </ol>
        <p className="leaderboard-note">
          {isSupabaseConfigured
            ? "Scores are shared through Supabase."
            : "Supabase is not configured. Scores are stored in this browser only."}
        </p>
      </aside>
    </section>
  );
}
