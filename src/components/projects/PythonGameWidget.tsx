import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { leaderboardSchema } from "../../data/portfolioData";
import { getSupabaseClient, isSupabaseConfigured } from "../../lib/supabaseClient";
import { SECRET_GAME_SCORE_EVENT } from "../../hooks/useSecretUnlock";

const gameRepositoryUrl = "https://github.com/BaggyBoi/low-effort-python-game-2";
const playerIdStorageKey = "low-effort-python-game-2-player-id";
const localScoresStorageKey = "low-effort-python-game-2-scores";
const gamePath = `${import.meta.env.BASE_URL}low-effort-python-game-2/index.html`;
const gameAssetBase = `${import.meta.env.BASE_URL}images/low-effort-python-game-2/`;
const gameStartedMessage = "low-effort-python-game-2:started";

interface LeaderboardEntry {
  player_id?: string;
  username: string;
  score: number;
  achieved_at: string;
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
    if (
      savedId &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        savedId,
      )
    ) {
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

export default function PythonGameWidget() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameInstance, setGameInstance] = useState(0);
  const [lastScore, setLastScore] = useState<number | null>(null);
  const [playerName, setPlayerName] = useState("");
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [leaderboardError, setLeaderboardError] = useState<string | null>(null);
  const [submissionMessage, setSubmissionMessage] = useState<string | null>(null);
  const [submissionError, setSubmissionError] = useState(false);
  const gameFrame = useRef<HTMLIFrameElement>(null);
  const gameArea = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isPlaying) return;

    gameArea.current?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "center",
    });
  }, [gameInstance, isPlaying]);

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

  useEffect(() => {
    function handleGameMessage(event: MessageEvent) {
      if (
        event.origin !== window.location.origin ||
        event.source !== gameFrame.current?.contentWindow ||
        typeof event.data !== "string"
      ) {
        return;
      }

      if (event.data === gameStartedMessage) {
        setLastScore(null);
        setHasSubmitted(false);
        setSubmissionMessage(null);
        setSubmissionError(false);
        return;
      }

      const match = /^low-effort-python-game-2:final-score:(\d+)$/.exec(event.data);
      if (match) {
        const score = Number(match[1]);
        setLastScore(score);
        window.dispatchEvent(new CustomEvent(SECRET_GAME_SCORE_EVENT, { detail: score }));
      }
    }

    window.addEventListener("message", handleGameMessage);
    return () => window.removeEventListener("message", handleGameMessage);
  }, []);

  async function handleScoreSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const username = playerName.trim();
    if (username.length < 1 || username.length > 20) {
      setSubmissionError(true);
      setSubmissionMessage("Enter a name between 1 and 20 characters.");
      return;
    }
    if (lastScore === null || lastScore < 1 || lastScore > 1_000_000) {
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
          p_score: lastScore,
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
        score: Math.max(existingScore?.score ?? 0, lastScore),
        achieved_at:
          existingScore && existingScore.score >= lastScore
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
          <p className="eyebrow">Project 04 · playable Python game</p>
          <h2 id="game-title">Low-Effort Python Game 2</h2>
          <p>
            Use the Left and Right Arrow keys to move. Press Space inside the
            game to start a run, catch fruit, and avoid bombs.
          </p>
          {lastScore !== null && (
            <p className="last-score" role="status">
              Last run: <strong>{lastScore} points</strong>
            </p>
          )}
          <button
            className="button button-dark game-launch"
            onClick={() => {
              setLastScore(null);
              setPlayerName("");
              setHasSubmitted(false);
              setSubmissionMessage(null);
              setIsPlaying(true);
              setGameInstance((instance) => instance + 1);
            }}
            type="button"
          >
            {isPlaying ? "Restart the game" : "Start the game"}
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
        <div className="game-play-area" ref={gameArea}>
          {isPlaying ? (
            <iframe
              className="game-frame"
              key={gameInstance}
              ref={gameFrame}
              src={gamePath}
              title="Play Low-Effort Python Game 2"
              allow="fullscreen"
            />
          ) : (
            <div
              className="game-preview"
              style={{
                backgroundImage: `linear-gradient(180deg, rgb(255 255 255 / 16%), transparent), url("${gameAssetBase}bg.png")`,
              }}
              aria-label="Low-Effort Python Game 2 preview"
            >
              <img src={`${gameAssetBase}apple.png`} alt="" />
              <img src={`${gameAssetBase}grapes.png`} alt="" />
              <img src={`${gameAssetBase}basket.png`} alt="" />
              <span>PRESS SPACE TO START</span>
            </div>
          )}
        </div>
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

        {lastScore !== null && lastScore > 0 && !hasSubmitted && (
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
              {isSubmitting ? "Submitting…" : `Submit ${lastScore} points`}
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
              <li
                key={`${entry.player_id ?? entry.username}-${index}`}
                data-rank={index + 1}
              >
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
