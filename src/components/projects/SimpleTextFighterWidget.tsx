import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useThemeJar } from "../../context/ThemeJarContext";
import type { ThemeName } from "../../data/portfolioData";

const maximumHealth = 20;
const enemyTemplate = {
  name: "Barug-og Shub",
  attackBonus: 6,
  armorClass: 2,
};
const repositoryUrl = "https://github.com/BaggyBoi/desperate_attempt";

const themeEndings: Record<
  ThemeName,
  {
    victoryTitle: string;
    victoryAction: string;
    defeatTitle: string;
    defeatAction: string;
  }
> = {
  pirate: {
    victoryTitle: "The Cap'n been hung!",
    victoryAction: "hang another",
    defeatTitle: "The Cap'n got the last laugh!",
    defeatAction: "try again",
  },
  child: {
    victoryTitle: "you defeated the monste!",
    victoryAction: "defeat anotha one!",
    defeatTitle: "the monste defeated you!",
    defeatAction: "try again!",
  },
  cyberpunk: {
    victoryTitle: "target eliminated",
    victoryAction: "move on to the next quest",
    defeatTitle: "operator down",
    defeatAction: "retry mission",
  },
  fantasy: {
    victoryTitle: "the dragon has been slain",
    victoryAction: "slay another",
    defeatTitle: "the dragon defeated you",
    defeatAction: "face the dragon again",
  },
  phosphor: {
    victoryTitle: "TARGET TERMINATED",
    victoryAction: "[ RUN AGAIN ]",
    defeatTitle: "OPERATOR DOWN",
    defeatAction: "[ RETRY ]",
  },
};

type BattleSide = "player" | "enemy";
type BattleState = "setup" | "active" | "victory" | "defeat";

interface Fighter {
  name: string;
  attackBonus: number;
  armorClass: number;
}

interface BattlePopup {
  id: number;
  side: BattleSide;
  result: "hit" | "miss" | "start";
  text: string;
}

interface BattleLogEntry {
  id: number;
  text: string;
}

function rollDie(sides: number): number {
  return Math.floor(Math.random() * sides) + 1;
}

export default function SimpleTextFighterWidget() {
  const { themeCopyKey } = useThemeJar();
  const [playerName, setPlayerName] = useState("");
  const [attackBonus, setAttackBonus] = useState(4);
  const [setupError, setSetupError] = useState<string | null>(null);
  const [player, setPlayer] = useState<Fighter | null>(null);
  const [playerHealth, setPlayerHealth] = useState(maximumHealth);
  const [enemyHealth, setEnemyHealth] = useState(maximumHealth);
  const [battleState, setBattleState] = useState<BattleState>("setup");
  const [battleLog, setBattleLog] = useState<BattleLogEntry[]>([]);
  const [popups, setPopups] = useState<BattlePopup[]>([]);
  const nextId = useRef(0);
  const attackButton = useRef<HTMLButtonElement>(null);
  const resultButton = useRef<HTMLButtonElement>(null);

  function makeLogEntry(text: string): BattleLogEntry {
    return { id: nextId.current++, text };
  }

  function startBattle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = playerName.trim();
    if (!name) {
      setSetupError("Enter a fighter name to begin the duel.");
      return;
    }

    setSetupError(null);
    setPlayer({ name, attackBonus, armorClass: 8 - attackBonus });
    setPlayerHealth(maximumHealth);
    setEnemyHealth(maximumHealth);
    setBattleState("active");
    setBattleLog([
      makeLogEntry(`${name} enters the arena. Barug-og Shub is ready to fight.`),
    ]);
    setPopups([
      {
        id: nextId.current++,
        side: "enemy",
        result: "start",
        text: "FIGHT!",
      },
    ]);
  }

  function startNextDuel() {
    if (!player) return;

    setPlayerHealth(maximumHealth);
    setEnemyHealth(maximumHealth);
    setBattleState("active");
    setBattleLog([
      makeLogEntry(`${player.name} enters the arena again. The duel begins!`),
    ]);
    setPopups([
      {
        id: nextId.current++,
        side: "enemy",
        result: "start",
        text: "FIGHT!",
      },
    ]);
  }

  function attack() {
    if (!player || battleState !== "active") return;

    const turnLog: BattleLogEntry[] = [];
    const turnPopups: BattlePopup[] = [];
    const attackRoll = rollDie(20);
    const playerTotal = attackRoll + player.attackBonus;
    const playerTarget = enemyTemplate.armorClass + 13;
    const playerHit = attackRoll !== 1 && playerTotal >= playerTarget;
    const playerDamage = playerHit ? rollDie(6) : 0;
    const remainingEnemyHealth = Math.max(0, enemyHealth - playerDamage);

    if (playerHit) {
      turnLog.push(
        makeLogEntry(
          `${player.name}: d20 ${attackRoll} + ${player.attackBonus} = ${playerTotal} vs ${playerTarget} — HIT for ${playerDamage} damage.`,
        ),
      );
      turnPopups.push({
        id: nextId.current++,
        side: "enemy",
        result: "hit",
        text: `HIT! -${playerDamage} HP`,
      });
    } else {
      const reason =
        attackRoll === 1
          ? "natural 1"
          : `${playerTotal} missed the ${playerTarget} target`;
      turnLog.push(
        makeLogEntry(`${player.name}: ${reason} — MISS.`),
      );
      turnPopups.push({
        id: nextId.current++,
        side: "enemy",
        result: "miss",
        text: "MISS!",
      });
    }

    setEnemyHealth(remainingEnemyHealth);
    if (remainingEnemyHealth === 0) {
      setBattleState("victory");
      turnLog.push(makeLogEntry(`${enemyTemplate.name} is down. You win!`));
    } else {
      const enemyRoll = rollDie(20);
      const enemyTotal = enemyRoll + enemyTemplate.attackBonus;
      const enemyTarget = player.armorClass + 13;
      const enemyHit = enemyRoll !== 1 && enemyTotal >= enemyTarget;
      const enemyDamage = enemyHit ? rollDie(6) : 0;
      const remainingPlayerHealth = Math.max(0, playerHealth - enemyDamage);

      if (enemyHit) {
        turnLog.push(
          makeLogEntry(
            `${enemyTemplate.name}: d20 ${enemyRoll} + ${enemyTemplate.attackBonus} = ${enemyTotal} vs ${enemyTarget} — HIT for ${enemyDamage} damage.`,
          ),
        );
        turnPopups.push({
          id: nextId.current++,
          side: "player",
          result: "hit",
          text: `HIT! -${enemyDamage} HP`,
        });
      } else {
        const reason =
          enemyRoll === 1
            ? "natural 1"
            : `${enemyTotal} missed the ${enemyTarget} target`;
        turnLog.push(
          makeLogEntry(`${enemyTemplate.name}: ${reason} — MISS.`),
        );
        turnPopups.push({
          id: nextId.current++,
          side: "player",
          result: "miss",
          text: "MISS!",
        });
      }

      setPlayerHealth(remainingPlayerHealth);
      if (remainingPlayerHealth === 0) {
        setBattleState("defeat");
        turnLog.push(makeLogEntry(`${player.name} is down. The duel is over.`));
      }
    }

    setBattleLog((entries) => [...entries, ...turnLog].slice(-8));
    setPopups(turnPopups);
  }

  const playerStatus = player
    ? `Attack +${player.attackBonus} · Armor ${player.armorClass}`
    : `Attack +${attackBonus} · Armor ${8 - attackBonus}`;
  const battleStatus =
    battleState === "victory"
      ? "Victory! Barug-og Shub has been defeated."
      : battleState === "defeat"
        ? "Defeat. Barug-og Shub wins this round."
        : "Your move - click Attack to roll.";
  const isFinished = battleState === "victory" || battleState === "defeat";
  const hasWon = battleState === "victory";
  const ending = themeEndings[themeCopyKey];

  useEffect(() => {
    if (isFinished) {
      resultButton.current?.focus();
    } else if (battleState === "active") {
      attackButton.current?.focus();
    }
  }, [battleState, isFinished]);

  return (
    <section className="game-showcase-main simple-fighter" aria-labelledby="simple-fighter-title">
      <header className="simple-fighter-heading">
        <div>
          <p className="eyebrow">PERSONAL PROJECT · D20 DUEL</p>
          <h2 id="simple-fighter-title">Simple Text-Based Fighter Game</h2>
        </div>
        <a
          className="github-link game-repository-link"
          href={repositoryUrl}
          target="_blank"
          rel="noreferrer"
        >
          View original Python source ↗
        </a>
      </header>
      <p className="simple-fighter-intro">
        A browser-sized duel based on my original Python rules. Choose your
        attack and armor, then follow every D20 roll, hit, and miss as you fight
        Barug-og Shub.
      </p>

      {battleState === "setup" || !player ? (
        <form className="battle-setup" onSubmit={startBattle}>
          <label className="battle-field-control">
            <span>Fighter name</span>
            <input
              autoComplete="nickname"
              aria-invalid={setupError !== null}
              aria-describedby={setupError ? "battle-setup-error" : undefined}
              maxLength={20}
              onChange={(event) => {
                setPlayerName(event.target.value);
                setSetupError(null);
              }}
              placeholder="Enter your name"
              required
              value={playerName}
            />
          </label>
          <label className="battle-field-control">
            <span>Attack bonus</span>
            <select
              onChange={(event) => setAttackBonus(Number(event.target.value))}
              value={attackBonus}
            >
              {[2, 3, 4, 5, 6].map((bonus) => (
                <option key={bonus} value={bonus}>
                  +{bonus} attack · {8 - bonus} armor
                </option>
              ))}
            </select>
          </label>
          <button className="button button-dark battle-start-button" type="submit">
            Start the duel
          </button>
          {setupError && (
            <p className="battle-setup-error" id="battle-setup-error" role="alert">
              {setupError}
            </p>
          )}
        </form>
      ) : (
        <div
          className={`battle-session${isFinished ? " battle-session--finished" : ""}`}
        >
          <p className="battle-status" role="status" aria-live="polite">
            {battleStatus}
          </p>
          <div className="battle-field">
            {[
              {
                side: "player" as const,
                fighter: player,
                health: playerHealth,
                status: playerStatus,
              },
              {
                side: "enemy" as const,
                fighter: enemyTemplate,
                health: enemyHealth,
                status: `Attack +${enemyTemplate.attackBonus} · Armor ${enemyTemplate.armorClass}`,
              },
            ].map(({ side, fighter, health, status }) => (
              <article
                className="battle-combatant"
                data-side={side}
                key={side}
                aria-label={`${fighter.name}, ${health} of ${maximumHealth} health`}
              >
                <p className="battle-combatant-label">
                  {side === "player" ? "YOUR FIGHTER" : "OPPONENT"}
                </p>
                <h3>{fighter.name}</h3>
                <div
                  className="battle-health-track"
                  role="progressbar"
                  aria-label={`${fighter.name} health`}
                  aria-valuemin={0}
                  aria-valuemax={maximumHealth}
                  aria-valuenow={health}
                  aria-valuetext={`${health} of ${maximumHealth} HP`}
                >
                  <span
                    className="battle-health-fill"
                    data-low-health={health <= 6}
                    style={{ width: `${(health / maximumHealth) * 100}%` }}
                  />
                </div>
                <p className="battle-combatant-stats">
                  <strong>{health}</strong> / {maximumHealth} HP · {status}
                </p>
                {popups
                  .filter((popup) => popup.side === side)
                  .map((popup) => (
                    <span
                      className={`battle-popup battle-popup--${popup.result}`}
                      key={popup.id}
                      aria-hidden="true"
                      onAnimationEnd={() =>
                        setPopups((current) =>
                          current.filter((entry) => entry.id !== popup.id),
                        )
                      }
                    >
                      {popup.text}
                    </span>
                  ))}
              </article>
            ))}
          </div>
          <div className="battle-actions">
            <button
              className="button button-dark battle-attack-button"
              ref={attackButton}
              disabled={battleState !== "active"}
              onClick={attack}
              type="button"
            >
              {battleState === "active" ? "Attack!" : "Duel finished"}
            </button>
          </div>
          <ol className="battle-log" aria-label="Battle log" aria-live="polite">
            {battleLog.map((entry) => (
              <li key={entry.id}>{entry.text}</li>
            ))}
          </ol>
          {isFinished && (
            <div
              className={`battle-result-overlay battle-result-overlay--${battleState}`}
              role="alert"
              aria-labelledby="battle-result-title"
            >
              <div className="battle-result-card">
                <p className="battle-result-outcome">
                  {hasWon ? "YOU WON" : "YOU LOST"}
                </p>
                <h3 id="battle-result-title">
                  {hasWon ? ending.victoryTitle : ending.defeatTitle}
                </h3>
                <button
                  className="button button-dark battle-result-action"
                  onClick={startNextDuel}
                  ref={resultButton}
                  type="button"
                >
                  {hasWon ? ending.victoryAction : ending.defeatAction}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
      <p className="battle-rules-note">
        You get 8 points to allocate between attack and armor. Max 6, min 2. The enemy has a fixed attack bonus of +6 and armor class of 2. You cannot choose this once you have started the game. To choose again, refresh the browser
      </p>
    </section>
  );
}
