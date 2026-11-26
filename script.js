const game = document.querySelector("[data-game]");

if (game) {
  const fighter = {
    playerHp: 20,
    enemyHp: 20,
    attack: 4,
    armor: 4,
    round: 0,
    finished: false
  };
  const log = game.querySelector("[data-combat-log]");
  const attackButton = game.querySelector("[data-attack]");
  const status = game.querySelector("[data-game-status]");
  const playerHp = game.querySelector("[data-player-hp]");
  const enemyHp = game.querySelector("[data-enemy-hp]");
  const playerBar = game.querySelector("[data-player-hp-bar]");
  const enemyBar = game.querySelector("[data-enemy-hp-bar]");

  function writeLog(message, kind = "") {
    const line = document.createElement("p");
    const count = document.createElement("span");
    count.textContent = String(fighter.round).padStart(2, "0");
    line.className = kind;
    line.append(count, document.createTextNode(message));
    log.append(line);
    log.scrollTop = log.scrollHeight;
  }

  function updateGame() {
    playerHp.textContent = fighter.playerHp;
    enemyHp.textContent = fighter.enemyHp;
    playerBar.style.width = `${fighter.playerHp * 5}%`;
    enemyBar.style.width = `${fighter.enemyHp * 5}%`;
    attackButton.disabled = fighter.finished;
    status.textContent = fighter.finished
      ? fighter.enemyHp <= 0 ? "PLAYER WINS" : "ENCOUNTER OVER"
      : "READY";

    for (const button of game.querySelectorAll("[data-stat]")) {
      const stat = button.dataset.stat;
      const other = stat === "attack" ? "armor" : "attack";
      const step = Number(button.dataset.step);
      const current = fighter[stat];
      button.disabled = fighter.finished || current + step < 2 || current + step > 6 || fighter[other] - step < 2 || fighter[other] - step > 6;
    }

    for (const stat of ["attack", "armor"]) {
      game.querySelector(`[data-stat-value="${stat}"]`).textContent = fighter[stat];
    }
  }

  game.addEventListener("click", (event) => {
    const statButton = event.target.closest("[data-stat]");
    if (statButton && !fighter.finished) {
      const stat = statButton.dataset.stat;
      const other = stat === "attack" ? "armor" : "attack";
      const step = Number(statButton.dataset.step);
      fighter[stat] += step;
      fighter[other] -= step;
      updateGame();
      return;
    }

    if (event.target.closest("[data-attack]") && !fighter.finished) {
      fighter.round += 1;
      const playerRoll = Math.ceil(Math.random() * 20);
      if (playerRoll === 1) {
        writeLog(`Natural 1. The attack misses.`, "log-miss");
      } else if (playerRoll + fighter.attack >= 15) {
        const damage = Math.ceil(Math.random() * 6);
        fighter.enemyHp = Math.max(0, fighter.enemyHp - damage);
        writeLog(`d20 ${playerRoll} + ${fighter.attack} hits for ${damage} damage.`, "log-hit");
      } else {
        writeLog(`d20 ${playerRoll} + ${fighter.attack} misses.`, "log-miss");
      }

      if (fighter.enemyHp <= 0) {
        fighter.finished = true;
        writeLog("The D&D fighter is down. Encounter over.", "log-hit");
      } else {
        const enemyRoll = Math.ceil(Math.random() * 20);
        if (enemyRoll === 1) {
          writeLog("The D&D fighter rolls a natural 1 and misses.", "log-hit");
        } else if (enemyRoll + 6 >= fighter.armor + 13) {
          const damage = Math.ceil(Math.random() * 6);
          fighter.playerHp = Math.max(0, fighter.playerHp - damage);
          writeLog(`The D&D fighter hits: d20 ${enemyRoll} + 6 deals ${damage}.`, "log-miss");
        } else {
          writeLog(`The D&D fighter rolls ${enemyRoll} + 6 and misses.`, "log-hit");
        }

        if (fighter.playerHp <= 0) {
          fighter.finished = true;
          writeLog("You are out of HP. Encounter over.", "log-miss");
        }
      }
      updateGame();
      return;
    }

    if (event.target.closest("[data-reset]")) {
      fighter.playerHp = 20;
      fighter.enemyHp = 20;
      fighter.attack = 4;
      fighter.armor = 4;
      fighter.round = 0;
      fighter.finished = false;
      log.replaceChildren();
      writeLog("Choose a loadout, then start the encounter.");
      updateGame();
    }
  });

  updateGame();
}
