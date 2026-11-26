const themes = [
  { id: "pirate", name: "Pirate waters" },
  { id: "medieval", name: "Moonlit realms" }
];
const themeStorageKey = "akaviri-portfolio-theme";
const storedTheme = localStorage.getItem(themeStorageKey);
const activeTheme = themes.some((theme) => theme.id === storedTheme) ? storedTheme : themes[0].id;

function updateThemeCopy(themeId) {
  const textAttribute = themeId === "medieval" ? "data-medieval-text" : "data-pirate-text";
  for (const element of document.querySelectorAll("[data-pirate-text][data-medieval-text]")) {
    element.textContent = element.getAttribute(textAttribute);
  }

  const labelAttribute = themeId === "medieval" ? "data-medieval-aria-label" : "data-pirate-aria-label";
  for (const element of document.querySelectorAll("[data-pirate-aria-label][data-medieval-aria-label]")) {
    element.setAttribute("aria-label", element.getAttribute(labelAttribute));
  }

  const combatLog = document.querySelector("[data-combat-log]");
  if (combatLog) {
    const previousName = themeId === "medieval" ? "Pirate Captain" : "Dragon";
    const nextName = themeId === "medieval" ? "Dragon" : "Pirate Captain";
    for (const line of combatLog.querySelectorAll("p")) {
      for (const node of line.childNodes) {
        if (node.nodeType === Node.TEXT_NODE) {
          node.textContent = node.textContent
            .split(`The ${previousName}`).join(`The ${nextName}`)
            .split(previousName).join(nextName);
        }
      }
    }
  }
}

document.body.dataset.theme = activeTheme;
updateThemeCopy(activeTheme);

const themeButton = document.createElement("button");
themeButton.className = "theme-jar";
themeButton.type = "button";
themeButton.innerHTML = '<svg viewBox="0 0 48 56" aria-hidden="true"><path d="M17 5h14v6l4 4v4l4 5v21c0 4-3 7-7 7H16c-4 0-7-3-7-7V24l5-5v-4l3-4z" fill="#d2c3a6" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><path d="M16 19h16M14 31c6-3 14 3 21 0v12c0 2-2 4-4 4H17c-2 0-3-2-3-4z" fill="#597c91" stroke="currentColor" stroke-width="2"/><path d="M19 6h10M17 12h14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><path d="m23 29 1.6 3.2 3.5.5-2.5 2.4.6 3.5-3.2-1.7-3.1 1.7.6-3.5-2.6-2.4 3.6-.5z" fill="#eee5cf"/></svg>';
themeButton.setAttribute("aria-label", "Change theme");
const themeAnnouncer = document.createElement("span");
themeAnnouncer.className = "theme-announcer";
themeAnnouncer.setAttribute("role", "status");
themeAnnouncer.setAttribute("aria-live", "polite");
document.body.append(themeButton, themeAnnouncer);

function updateThemeButton(themeId) {
  const currentIndex = themes.findIndex((theme) => theme.id === themeId);
  const currentTheme = themes[currentIndex];
  const nextTheme = themes[(currentIndex + 1) % themes.length];
  themeButton.dataset.current = currentTheme.name;
  themeButton.title = `Theme: ${currentTheme.name}. Click for ${nextTheme.name}.`;
  themeButton.setAttribute("aria-label", `Current theme: ${currentTheme.name}. Change to ${nextTheme.name}.`);
}

updateThemeButton(activeTheme);
function applyTheme(nextTheme) {
  document.body.dataset.theme = nextTheme.id;
  localStorage.setItem(themeStorageKey, nextTheme.id);
  updateThemeCopy(nextTheme.id);
  updateThemeButton(nextTheme.id);
  themeAnnouncer.textContent = `Theme changed to ${nextTheme.name}.`;
  themeButton.classList.remove("is-shaking");
  void themeButton.offsetWidth;
  themeButton.classList.add("is-shaking");
}

themeButton.addEventListener("click", () => {
  const currentIndex = themes.findIndex((theme) => theme.id === document.body.dataset.theme);
  const nextTheme = themes[(currentIndex + 1) % themes.length];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!reduceMotion && typeof document.startViewTransition === "function") {
    document.startViewTransition(() => applyTheme(nextTheme));
    return;
  }

  applyTheme(nextTheme);
});

themeButton.addEventListener("animationend", (event) => {
  if (event.animationName === "jar-click-shake") {
    themeButton.classList.remove("is-shaking");
  }
});

const shipCount = 2 + Math.floor(Math.random() * 2);
const ships = [];
const fantasyFigures = [
  { src: "assets/sword-knight.svg", className: "fantasy-figure fantasy-knight", width: 122, left: 0.13, top: 0.28, ratio: 160 / 120 },
  { src: "assets/dragon.svg", className: "fantasy-figure fantasy-dragon", width: 190, left: 0.7, top: 0.63, ratio: 140 / 200 }
];
const figureElements = fantasyFigures.map((figure) => {
  const image = document.createElement("img");
  image.className = figure.className;
  image.src = figure.src;
  image.alt = "";
  image.setAttribute("aria-hidden", "true");
  document.body.append(image);
  return { ...figure, element: image };
});

for (let index = 0; index < shipCount; index += 1) {
  const ship = document.createElement("img");
  ship.className = "sea-ship";
  ship.src = "assets/ship.svg";
  ship.alt = "";
  ship.setAttribute("aria-hidden", "true");

  const width = 90 + Math.random() * 70;
  const verticalBand = (index + Math.random()) / shipCount;
  const horizontalPosition = Math.random();
  ship.style.width = `${width}px`;
  ship.style.opacity = String(0.42 + Math.random() * 0.2);
  if (Math.random() < 0.5) {
    ship.style.transform = "scaleX(-1)";
  }
  ships.push({ element: ship, width, verticalBand, horizontalPosition });
  document.body.append(ship);
}

function positionShips() {
  const pageWidth = document.documentElement.clientWidth;
  const pageHeight = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);

  for (const ship of ships) {
    const height = ship.width * 76 / 180;
    const maxLeft = Math.max(0, pageWidth - ship.width);
    const maxTop = Math.max(0, pageHeight - height);
    ship.element.style.left = `${ship.horizontalPosition * maxLeft}px`;
    ship.element.style.top = `${ship.verticalBand * maxTop}px`;
  }

  for (const figure of figureElements) {
    const width = Math.min(figure.width, pageWidth * 0.34);
    const height = width * figure.ratio;
    figure.element.style.width = `${width}px`;
    figure.element.style.left = `${Math.max(0, pageWidth - width) * figure.left}px`;
    figure.element.style.top = `${Math.max(0, pageHeight - height) * figure.top}px`;
  }
}

positionShips();
window.addEventListener("load", positionShips, { once: true });
window.addEventListener("resize", positionShips);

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

  function opponentName() {
    return document.body.dataset.theme === "medieval" ? "The Dragon" : "The Pirate Captain";
  }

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
        writeLog(`${opponentName()} is down. Encounter over.`, "log-hit");
      } else {
        const enemyRoll = Math.ceil(Math.random() * 20);
        if (enemyRoll === 1) {
          writeLog(`${opponentName()} rolls a natural 1 and misses.`, "log-hit");
        } else if (enemyRoll + 6 >= fighter.armor + 13) {
          const damage = Math.ceil(Math.random() * 6);
          fighter.playerHp = Math.max(0, fighter.playerHp - damage);
          writeLog(`${opponentName()} hits: d20 ${enemyRoll} + 6 deals ${damage}.`, "log-miss");
        } else {
          writeLog(`${opponentName()} rolls ${enemyRoll} + 6 and misses.`, "log-hit");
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
