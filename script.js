const themes = [
  { id: "pirate", name: "Pirate waters" },
  { id: "medieval", name: "Moonlit realms" },
  { id: "cyberpunk", name: "Cyberpunk" },
  { id: "pixel-frontier", name: "Pixel Frontier" }
];
const themeStorageKey = "akaviri-portfolio-theme";
const themeJarClickedKey = "akaviri-portfolio-theme-jar-clicked";
const themeJarIntroKey = "akaviri-portfolio-theme-jar-intro-seen";
const storedTheme = localStorage.getItem(themeStorageKey);
const themeJarWasClicked = localStorage.getItem(themeJarClickedKey) === "true";
const themeJarIntroWasSeen = localStorage.getItem(themeJarIntroKey) === "true";
const activeTheme = themes.some((theme) => theme.id === storedTheme) ? storedTheme : themes[0].id;

function updateThemeCopy(themeId) {
  const textAttribute = `data-${themeId}-text`;
  for (const element of document.querySelectorAll("[data-pirate-text]")) {
    const themedText = element.getAttribute(textAttribute);
    element.textContent = themedText ?? element.getAttribute("data-pirate-text");
  }

  const imageAttribute = `data-${themeId}-src`;
  for (const image of document.querySelectorAll("img[data-pirate-src]")) {
    image.src = image.getAttribute(imageAttribute) ?? image.getAttribute("data-pirate-src");
  }

  const labelAttribute = `data-${themeId}-aria-label`;
  for (const element of document.querySelectorAll("[data-pirate-aria-label]")) {
    const themedLabel = element.getAttribute(labelAttribute);
    element.setAttribute("aria-label", themedLabel ?? element.getAttribute("data-pirate-aria-label"));
  }

  const combatLog = document.querySelector("[data-combat-log]");
  if (combatLog) {
    const opponentNames = ["Pirate Captain", "Dragon", "Neon Sentinel", "Cave Slime"];
    const nextName = themeId === "medieval"
      ? "Dragon"
      : themeId === "cyberpunk"
        ? "Neon Sentinel"
        : themeId === "pixel-frontier" ? "Cave Slime" : "Pirate Captain";
    for (const line of combatLog.querySelectorAll("p")) {
      for (const node of line.childNodes) {
        if (node.nodeType === Node.TEXT_NODE) {
          for (const previousName of opponentNames) {
            node.textContent = node.textContent.split(previousName).join(nextName);
          }
        }
      }
    }
  }

  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) {
    themeColor.content = themeId === "cyberpunk"
      ? "#080c10"
      : themeId === "medieval" ? "#111a24" : themeId === "pixel-frontier" ? "#6588a2" : "#173a8b";
  }
}

document.body.dataset.theme = activeTheme;
updateThemeCopy(activeTheme);

const themeButton = document.createElement("button");
themeButton.className = "theme-jar";
if (!themeJarIntroWasSeen) {
  themeButton.classList.add("theme-jar--intro-pending");
}
if (themeJarWasClicked) {
  themeButton.classList.add("theme-jar--clicked");
}
themeButton.type = "button";
themeButton.innerHTML = '<svg viewBox="0 0 48 56" aria-hidden="true"><path d="M17 5h14v6l4 4v4l4 5v21c0 4-3 7-7 7H16c-4 0-7-3-7-7V24l5-5v-4l3-4z" fill="#d2c3a6" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><path d="M16 19h16M14 31c6-3 14 3 21 0v12c0 2-2 4-4 4H17c-2 0-3-2-3-4z" fill="#597c91" stroke="currentColor" stroke-width="2"/><path d="M19 6h10M17 12h14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><path d="m23 29 1.6 3.2 3.5.5-2.5 2.4.6 3.5-3.2-1.7-3.1 1.7.6-3.5-2.6-2.4 3.6-.5z" fill="#eee5cf"/></svg>';
themeButton.setAttribute("aria-label", "Change theme");
const themeAnnouncer = document.createElement("span");
themeAnnouncer.className = "theme-announcer";
themeAnnouncer.setAttribute("role", "status");
themeAnnouncer.setAttribute("aria-live", "polite");
const transitionSpace = document.createElement("div");
transitionSpace.className = "theme-transition-space";
transitionSpace.setAttribute("aria-hidden", "true");
transitionSpace.innerHTML = `
  <svg class="theme-transition-space-art" viewBox="0 0 1000 800" preserveAspectRatio="none" focusable="false">
    <defs>
      <radialGradient id="theme-space-depth" cx=".5" cy=".42" r=".78">
        <stop stop-color="#17234a"/>
        <stop offset=".54" stop-color="#0c1534"/>
        <stop offset="1" stop-color="#070b20"/>
      </radialGradient>
      <radialGradient id="theme-space-vignette" cx=".5" cy=".46" r=".72">
        <stop offset=".48" stop-color="#020614" stop-opacity="0"/>
        <stop offset="1" stop-color="#020614" stop-opacity=".72"/>
      </radialGradient>
      <radialGradient id="theme-nebula-violet">
        <stop stop-color="#f16acb" stop-opacity=".64"/>
        <stop offset=".42" stop-color="#8d4cda" stop-opacity=".38"/>
        <stop offset="1" stop-color="#5637a8" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="theme-nebula-blue">
        <stop stop-color="#57e5f4" stop-opacity=".54"/>
        <stop offset=".48" stop-color="#3989e8" stop-opacity=".32"/>
        <stop offset="1" stop-color="#2847a3" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="theme-nebula-rose">
        <stop stop-color="#ffb05e" stop-opacity=".42"/>
        <stop offset=".46" stop-color="#e681c3" stop-opacity=".28"/>
        <stop offset="1" stop-color="#aa477d" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="theme-nebula-gold">
        <stop stop-color="#ffe9a8" stop-opacity=".28"/>
        <stop offset="1" stop-color="#b35c9d" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="theme-galaxy-ribbon" x1="0" y1="0" x2="1" y2="1">
        <stop stop-color="#8cecff" stop-opacity="0"/>
        <stop offset=".3" stop-color="#c1a1ff" stop-opacity=".34"/>
        <stop offset=".58" stop-color="#ff9fd9" stop-opacity=".24"/>
        <stop offset="1" stop-color="#ffe8aa" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="theme-space-horizon" x1="0" y1="0" x2="0" y2="1">
        <stop stop-color="#5a8bf1" stop-opacity="0"/>
        <stop offset=".44" stop-color="#67caff" stop-opacity=".08"/>
        <stop offset="1" stop-color="#d47cec" stop-opacity=".3"/>
      </linearGradient>
      <radialGradient id="theme-planet-sheen" cx=".3" cy=".25" r=".86">
        <stop stop-color="#ffc4df"/>
        <stop offset=".48" stop-color="#8b77de"/>
        <stop offset="1" stop-color="#173f88"/>
      </radialGradient>
      <pattern id="theme-star-grain" width="92" height="76" patternUnits="userSpaceOnUse">
        <circle cx="12" cy="21" r="1" fill="#eaf7ff" opacity=".58"/>
        <circle cx="61" cy="12" r=".8" fill="#d9c9ff" opacity=".7"/>
        <circle cx="43" cy="58" r="1.1" fill="#c6f3ff" opacity=".52"/>
        <path d="M82 42v5m-2.5-2.5h5" stroke="#ffe8b1" stroke-width=".7" opacity=".6"/>
      </pattern>
      <filter id="theme-starlight" x="-100%" y="-100%" width="300%" height="300%">
        <feGaussianBlur stdDeviation="3" result="blur"/>
        <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <filter id="theme-planet-shadow" x="-30%" y="-30%" width="160%" height="180%">
        <feGaussianBlur in="SourceAlpha" stdDeviation="9" result="blur"/>
        <feOffset in="blur" dx="2" dy="12" result="shadow"/>
        <feComponentTransfer in="shadow" result="shadow-alpha"><feFuncA type="linear" slope=".45"/></feComponentTransfer>
        <feMerge><feMergeNode in="shadow-alpha"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <clipPath id="theme-planet-clip">
        <circle cx="805" cy="219" r="79"/>
      </clipPath>
    </defs>
    <rect width="1000" height="800" fill="url(#theme-space-depth)"/>
    <rect width="1000" height="800" fill="url(#theme-star-grain)"/>
    <rect width="1000" height="800" fill="url(#theme-space-vignette)"/>
    <ellipse cx="140" cy="229" rx="470" ry="354" fill="url(#theme-nebula-violet)"/>
    <ellipse cx="843" cy="272" rx="390" ry="322" fill="url(#theme-nebula-blue)"/>
    <ellipse cx="548" cy="705" rx="520" ry="310" fill="url(#theme-nebula-rose)"/>
    <ellipse cx="519" cy="316" rx="360" ry="185" fill="url(#theme-nebula-gold)"/>
    <g fill="none" stroke="url(#theme-galaxy-ribbon)" stroke-linecap="round">
      <path d="M-80 438C142 322 282 377 427 311s296-156 653-45" stroke-width="92" opacity=".4"/>
      <path d="M-60 453C147 345 286 394 432 328s298-156 646-50" stroke-width="35" opacity=".58"/>
      <path d="M-30 468C163 373 305 414 448 350s288-145 608-67" stroke-width="5" opacity=".72"/>
    </g>
    <g fill="none" stroke="#b9a2ff" opacity=".2">
      <path d="M-40 223C149 95 288 121 427 227s260 128 424 13 182-90 227-59" stroke-width="2"/>
      <path d="M-30 238C150 116 284 141 421 241s259 125 419 11 185-84 211-62" stroke-width="1"/>
      <path d="M90 642c143-113 271-96 397-21s224 90 356 13 125-75 192-42" stroke-width="2"/>
    </g>
    <rect y="420" width="1000" height="380" fill="url(#theme-space-horizon)"/>
    <g fill="none" stroke="#a9d8ff" opacity=".19">
      <circle cx="493" cy="391" r="267" stroke-width="1"/>
      <circle cx="493" cy="391" r="288" stroke-width="1" stroke-dasharray="2 12"/>
      <path d="M493 82v24m0 570v24M184 391h24m570 0h24M275 173l17 17m402 402 17 17M711 173l-17 17M292 592l-17 17" stroke-width="2"/>
    </g>
    <g opacity=".8">
      <circle cx="805" cy="219" r="97" fill="#69d9ff" opacity=".13" filter="url(#theme-planet-shadow)"/>
      <ellipse cx="805" cy="225" rx="132" ry="39" transform="rotate(-21 805 225)" fill="#020614" opacity=".46" filter="url(#theme-planet-shadow)"/>
      <ellipse cx="805" cy="219" rx="118" ry="29" transform="rotate(-21 805 219)" fill="none" stroke="#ffd99d" stroke-width="6" opacity=".67"/>
      <ellipse cx="805" cy="219" rx="112" ry="25" transform="rotate(-21 805 219)" fill="none" stroke="#fff1d2" stroke-width="1.5" opacity=".8"/>
      <circle cx="805" cy="219" r="79" fill="url(#theme-planet-sheen)" stroke="#ffdfbd" stroke-width="2" filter="url(#theme-planet-shadow)"/>
      <g clip-path="url(#theme-planet-clip)" fill="none" stroke-linecap="round">
        <circle cx="778" cy="193" r="15" fill="#352f72" fill-opacity=".32" stroke="#ffd7e8" stroke-opacity=".3" stroke-width="2"/>
        <ellipse cx="837" cy="239" rx="12" ry="8" fill="#233d7d" fill-opacity=".36" stroke="#c6f3ff" stroke-opacity=".28" stroke-width="2"/>
        <circle cx="839" cy="179" r="6" fill="#f3a9d8" fill-opacity=".3" stroke="#ffe5ef" stroke-opacity=".32" stroke-width="1.5"/>
        <path d="M724 193c42-19 91-14 154 12M720 225c49-18 105-13 171 10M728 257c46-16 97-12 153 7" stroke="#ffd1ca" stroke-width="11" opacity=".3"/>
        <path d="M747 158c21 34 31 77 25 126M807 139c-12 46-5 96 14 152M852 151c-13 28-14 69 1 113" stroke="#c5f7ff" stroke-width="5" opacity=".27"/>
        <path d="M730 208c45-17 96-12 156 9" stroke="#fff3d4" stroke-width="2" opacity=".72"/>
      </g>
      <circle cx="779" cy="190" r="18" fill="none" stroke="#fff0f8" stroke-width="2" opacity=".22"/>
      <path d="M746 178c14-25 34-40 59-46" fill="none" stroke="#fff0f8" stroke-width="3" stroke-linecap="round" opacity=".64"/>
      <ellipse cx="805" cy="219" rx="118" ry="29" transform="rotate(-21 805 219)" fill="none" stroke="#f8a5da" stroke-width="3" stroke-dasharray="3 7"/>
    </g>
    <g fill="#e9f4ff" filter="url(#theme-starlight)">
      <path d="m180 130 5 15 15 5-15 5-5 15-5-15-15-5 15-5z" fill="#fff0bf"/>
      <path d="m333 560 4 12 12 4-12 4-4 12-4-12-12-4 12-4z" fill="#c8b3ff"/>
      <path d="m913 492 4 11 11 4-11 4-4 11-4-11-11-4 11-4z" fill="#8feaff"/>
      <circle cx="77" cy="354" r="3.3"/><circle cx="262" cy="280" r="2.6"/>
      <circle cx="380" cy="120" r="2.8"/><circle cx="554" cy="196" r="3"/>
      <circle cx="655" cy="99" r="2.5"/><circle cx="695" cy="339" r="3.1"/>
      <circle cx="934" cy="152" r="2.7"/><circle cx="92" cy="693" r="2.8"/>
      <circle cx="237" cy="627" r="2.3"/><circle cx="426" cy="691" r="2.6"/>
      <circle cx="613" cy="535" r="2.8"/><circle cx="861" cy="652" r="3"/>
    </g>
    <g fill="#e9f4ff">
      <circle cx="76" cy="103" r="2.2" opacity=".92"/><circle cx="160" cy="385" r="1.5" opacity=".72"/>
      <circle cx="241" cy="154" r="1.8" opacity=".78"/><circle cx="330" cy="299" r="2.1" opacity=".88"/>
      <circle cx="387" cy="86" r="1.4" opacity=".7"/><circle cx="452" cy="212" r="1.6" opacity=".76"/>
      <circle cx="558" cy="106" r="2" opacity=".9"/><circle cx="618" cy="349" r="1.5" opacity=".68"/>
      <circle cx="697" cy="163" r="1.8" opacity=".8"/><circle cx="772" cy="385" r="2.2" opacity=".9"/>
      <circle cx="883" cy="103" r="1.5" opacity=".7"/><circle cx="947" cy="300" r="2" opacity=".82"/>
      <circle cx="105" cy="594" r="1.7" opacity=".76"/><circle cx="223" cy="710" r="2" opacity=".86"/>
      <circle cx="350" cy="530" r="1.4" opacity=".68"/><circle cx="474" cy="744" r="1.8" opacity=".8"/>
      <circle cx="644" cy="596" r="2" opacity=".86"/><circle cx="759" cy="700" r="1.5" opacity=".72"/>
      <circle cx="901" cy="567" r="1.9" opacity=".82"/><circle cx="968" cy="738" r="1.4" opacity=".7"/>
    </g>
    <g fill="none" stroke="#bce9ff" stroke-linecap="round">
      <path d="m140 178 16-23 17 23-17 22z" stroke-width="1.4" opacity=".72"/>
      <path d="m830 474 12-18 13 18-13 18z" stroke-width="1.2" opacity=".64"/>
      <path d="M76 460 104 433 133 449" stroke-width="1" opacity=".38"/>
      <path d="M866 257 896 278 923 261" stroke-width="1" opacity=".4"/>
      <path d="M91 354 160 385 241 154 330 299 387 86" stroke-width="1.3" opacity=".35"/>
      <path d="M558 106 618 349 697 163 772 385 883 103 947 300" stroke-width="1.3" opacity=".32"/>
      <circle cx="160" cy="385" r="26" stroke="#8beaff" opacity=".32"/>
      <circle cx="618" cy="349" r="36" stroke="#caa8ff" stroke-dasharray="1 7" opacity=".6"/>
    </g>
    <path d="M182 654a30 30 0 1 1-31-40 23 23 0 0 0 31 40Z" fill="#ffe5a7" opacity=".9"/>
    <g fill="none" stroke="#ffe1a6" stroke-width="1.4" opacity=".38">
      <path d="M53 293c22-14 44-14 66 0-22 14-44 14-66 0Zm-9 0h84"/>
      <path d="M884 682c18-12 36-12 54 0-18 12-36 12-54 0Zm-7 0h68"/>
      <path d="M407 574c28-18 56-18 84 0-28 18-56 18-84 0Zm-11 0h106"/>
    </g>
    <g fill="#ffe8b1" opacity=".7">
      <circle cx="55" cy="293" r="3"/><circle cx="115" cy="293" r="3"/>
      <circle cx="888" cy="682" r="3"/><circle cx="934" cy="682" r="3"/>
      <circle cx="412" cy="574" r="3"/><circle cx="486" cy="574" r="3"/>
    </g>
    <path d="m200 507 92-47M703 532l89-38M517 258l37-61" stroke="#a9d8ff" stroke-width="2" stroke-linecap="round" opacity=".36"/>
  </svg>
`;
const transitionJar = document.createElement("div");
transitionJar.className = "theme-transition-jar";
transitionJar.setAttribute("aria-hidden", "true");
transitionJar.innerHTML = `
  <svg class="theme-transition-jar-art" viewBox="0 -11 1000 800" preserveAspectRatio="none" focusable="false">
    <defs>
      <linearGradient id="theme-jar-glass" x1="0" x2="1">
        <stop stop-color="#99e5ff" stop-opacity=".42"/>
        <stop offset=".08" stop-color="#e9fbff" stop-opacity=".12"/>
        <stop offset=".2" stop-color="#e9fbff" stop-opacity=".025"/>
        <stop offset=".5" stop-color="#bdeaff" stop-opacity=".08"/>
        <stop offset=".82" stop-color="#d7f6ff" stop-opacity=".04"/>
        <stop offset="1" stop-color="#82d8ff" stop-opacity=".38"/>
      </linearGradient>
      <linearGradient id="theme-jar-glass-shade" x1="0" y1="0" x2="1" y2="0">
        <stop stop-color="#102440" stop-opacity=".54"/>
        <stop offset=".1" stop-color="#c5f4ff" stop-opacity=".16"/>
        <stop offset=".28" stop-color="#ffffff" stop-opacity=".025"/>
        <stop offset=".76" stop-color="#d8f8ff" stop-opacity=".035"/>
        <stop offset=".92" stop-color="#a8e7ff" stop-opacity=".18"/>
        <stop offset="1" stop-color="#102440" stop-opacity=".58"/>
      </linearGradient>
      <linearGradient id="theme-jar-cork" x1="0" y1="0" x2="1" y2="1">
        <stop stop-color="#f2d89d"/>
        <stop offset=".5" stop-color="#98744b"/>
        <stop offset="1" stop-color="#e3c28a"/>
      </linearGradient>
      <linearGradient id="theme-jar-gold" x1="0" y1="0" x2="1" y2="1">
        <stop stop-color="#fff5c8"/>
        <stop offset=".48" stop-color="#d8ad62"/>
        <stop offset="1" stop-color="#8c6339"/>
      </linearGradient>
      <linearGradient id="theme-jar-liquid" x1="0" y1="0" x2="0" y2="1">
        <stop stop-color="#77eaff" stop-opacity=".06"/>
        <stop offset=".42" stop-color="#52caff" stop-opacity=".3"/>
        <stop offset="1" stop-color="#7c62df" stop-opacity=".48"/>
      </linearGradient>
      <pattern id="theme-jar-cork-grain" width="19" height="15" patternUnits="userSpaceOnUse">
        <path d="M2 4 5 2m4 8 4-3m2 6 2-2" stroke="#684a31" stroke-width="1" opacity=".45"/>
        <circle cx="13" cy="3" r="1" fill="#fff0c8" opacity=".65"/>
      </pattern>
      <clipPath id="theme-jar-interior">
        <path d="M432 76H568V132C568 171 595 190 631 214 672 241 690 271 690 312V658C690 696 663 724 626 724H374C337 724 310 696 310 658V312C310 271 328 241 369 214 405 190 432 171 432 132Z"/>
      </clipPath>
      <filter id="theme-jar-glow" x="-100%" y="-100%" width="300%" height="300%">
        <feGaussianBlur stdDeviation="5" result="blur"/>
        <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <filter id="theme-jar-shadow" x="-30%" y="-20%" width="160%" height="170%">
        <feGaussianBlur in="SourceAlpha" stdDeviation="13" result="blur"/>
        <feOffset in="blur" dx="0" dy="18" result="shadow"/>
        <feComponentTransfer in="shadow" result="shadow-alpha"><feFuncA type="linear" slope=".5"/></feComponentTransfer>
        <feMerge><feMergeNode in="shadow-alpha"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>
    <path d="M420 60H580V128C580 163 604 183 640 207 682 235 704 267 704 310V660C704 707 671 740 628 740H372C329 740 296 707 296 660V310C296 267 318 235 360 207 396 183 420 163 420 128Z" fill="#030715" opacity=".62" filter="url(#theme-jar-shadow)"/>
    <g clip-path="url(#theme-jar-interior)">
      <path d="M290 594Q380 574 464 596T640 594 720 592V750H280Z" fill="url(#theme-jar-liquid)"/>
      <path d="M300 610Q380 590 464 612T640 610 710 608" fill="none" stroke="#9af3ff" stroke-width="3" opacity=".68"/>
      <path d="M310 659Q400 642 487 661T690 656" fill="none" stroke="#b38cf4" stroke-width="2" opacity=".45"/>
      <circle cx="365" cy="560" r="5" fill="#b9f4ff" opacity=".75"/>
      <circle cx="642" cy="526" r="4" fill="#b9f4ff" opacity=".68"/>
      <circle cx="402" cy="630" r="3" fill="#fff0bd" opacity=".8"/>
      <circle cx="600" cy="578" r="3" fill="#fff0bd" opacity=".74"/>
      <circle cx="452" cy="550" r="7" fill="none" stroke="#e8fbff" stroke-width="2" opacity=".54"/>
      <circle cx="567" cy="649" r="9" fill="none" stroke="#bcefff" stroke-width="2" opacity=".42"/>
      <path d="M342 681Q410 698 472 686M528 690Q587 700 650 680" fill="none" stroke="#f4fcff" stroke-width="2" opacity=".32"/>
    </g>
    <path d="M420 60H580V128C580 163 604 183 640 207 682 235 704 267 704 310V660C704 707 671 740 628 740H372C329 740 296 707 296 660V310C296 267 318 235 360 207 396 183 420 163 420 128Z" fill="url(#theme-jar-glass)" stroke="#bcefff" stroke-width="10" stroke-linejoin="round"/>
    <path d="M420 60H580V128C580 163 604 183 640 207 682 235 704 267 704 310V660C704 707 671 740 628 740H372C329 740 296 707 296 660V310C296 267 318 235 360 207 396 183 420 163 420 128Z" fill="url(#theme-jar-glass-shade)" opacity=".56"/>
    <path d="M432 69H568V128C568 166 594 185 628 208M372 728H628" fill="none" stroke="#f4fcff" stroke-width="4" stroke-linecap="round" opacity=".74"/>
    <path d="M434 60V38Q500 18 566 38V60Z" fill="url(#theme-jar-cork)" stroke="#f4dca8" stroke-width="5" stroke-linejoin="round"/>
    <path d="M434 60V38Q500 18 566 38V60Z" fill="url(#theme-jar-cork-grain)" opacity=".48"/>
    <path d="M447 43Q500 29 553 43M451 52H549" fill="none" stroke="#fff0c8" stroke-width="3" stroke-linecap="round" opacity=".78"/>
    <ellipse cx="500" cy="61" rx="81" ry="10" fill="#94d6ed" fill-opacity=".3" stroke="#f4fcff" stroke-width="4"/>
    <path d="M412 75H588M414 91H586" fill="none" stroke="#f5d99b" stroke-width="5" stroke-linecap="round"/>
    <path d="M326 325V642C326 675 340 695 366 708M674 325V642C674 675 660 695 634 708" fill="none" stroke="#ecfaff" stroke-width="6" stroke-linecap="round" opacity=".7"/>
    <path d="M342 314V611C342 651 350 678 375 697M658 314V611C658 651 650 678 625 697" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity=".44"/>
    <path d="M344 232Q392 201 408 165M656 232Q608 201 592 165" fill="none" stroke="#f1d59a" stroke-width="4" stroke-linecap="round" opacity=".8"/>
    <path d="M354 272Q374 257 391 251M646 272Q626 257 609 251" fill="none" stroke="#e5f8ff" stroke-width="3" stroke-linecap="round" opacity=".66"/>
    <circle cx="350" cy="411" r="15" fill="#0b1638" fill-opacity=".36" stroke="#f0d99f" stroke-width="3"/>
    <circle cx="650" cy="411" r="15" fill="#0b1638" fill-opacity=".36" stroke="#f0d99f" stroke-width="3"/>
    <path d="m350 400 3.2 7.6 8.2.7-6.2 5.4 1.8 8-7-4.3-7 4.3 1.8-8-6.2-5.4 8.2-.7zM650 400l3.2 7.6 8.2.7-6.2 5.4 1.8 8-7-4.3-7 4.3 1.8-8-6.2-5.4 8.2-.7z" fill="url(#theme-jar-gold)" filter="url(#theme-jar-glow)"/>
    <path d="M366 685Q500 714 634 685" fill="none" stroke="#f3d9a1" stroke-width="3" opacity=".76"/>
    <circle cx="388" cy="487" r="4" fill="#dffaff" opacity=".8"/>
    <circle cx="612" cy="527" r="5" fill="#dffaff" opacity=".76"/>
    <path d="M390 295C378 315 374 340 374 367M610 295C622 315 626 340 626 367" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity=".3"/>
    <path d="M407 135Q406 178 384 199M593 135Q594 178 616 199" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity=".58"/>
    <ellipse cx="500" cy="733" rx="122" ry="12" fill="#d9f7ff" fill-opacity=".18"/>
  </svg>
`;
document.body.append(themeButton, themeAnnouncer, transitionSpace, transitionJar);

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
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  document.body.dataset.theme = nextTheme.id;
  localStorage.setItem(themeStorageKey, nextTheme.id);
  updateThemeCopy(nextTheme.id);
  updateThemeButton(nextTheme.id);
  themeAnnouncer.textContent = `Theme changed to ${nextTheme.name}.`;
}

themeButton.addEventListener("click", () => {
  localStorage.setItem(themeJarClickedKey, "true");
  themeButton.classList.add("theme-jar--clicked");

  const currentIndex = themes.findIndex((theme) => theme.id === document.body.dataset.theme);
  const nextTheme = themes[(currentIndex + 1) % themes.length];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (document.body.dataset.theme === "pirate" && !reduceMotion && typeof document.startViewTransition === "function") {
    document.body.classList.add("theme-transition-active");
    themeButton.disabled = true;
    const transition = document.startViewTransition(() => applyTheme(nextTheme));
    const finishTransition = () => {
      document.body.classList.remove("theme-transition-active");
      themeButton.disabled = false;
    };
    transition.finished.then(finishTransition, finishTransition);
    return;
  }

  applyTheme(nextTheme);
});

if (!themeJarIntroWasSeen && activeTheme === "pirate") {
  window.setTimeout(() => {
    localStorage.setItem(themeJarIntroKey, "true");

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      themeButton.classList.remove("theme-jar--intro-pending");
      return;
    }

    themeButton.addEventListener("animationend", (event) => {
      if (event.target === themeButton && event.animationName === "jar-power-up") {
        themeButton.classList.remove("theme-jar--entering");
      }
    });
    themeButton.classList.remove("theme-jar--intro-pending");
    themeButton.classList.add("theme-jar--entering");
  }, 10000);
} else {
  themeButton.classList.remove("theme-jar--intro-pending");
}

const scriptBaseUrl = new URL(".", document.currentScript?.src || window.location.href);
const shipCount = 2 + Math.floor(Math.random() * 2);
const ships = [];
const fantasyFigures = [
  { src: new URL("assets/sword-knight.svg", scriptBaseUrl).href, className: "fantasy-figure fantasy-knight", width: 122, left: 0.13, top: 0.28, ratio: 160 / 120 },
  { src: new URL("assets/dragon.svg", scriptBaseUrl).href, className: "fantasy-figure fantasy-dragon", width: 190, left: 0.7, top: 0.63, ratio: 140 / 200 }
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
  ship.src = new URL("assets/ship2.svg", scriptBaseUrl).href;
  ship.alt = "";
  ship.setAttribute("aria-hidden", "true");

  const width = 90 + Math.random() * 70;
  const verticalBand = (index + Math.random()) / shipCount;
  ship.style.width = `${width}px`;
  ship.style.opacity = String(0.42 + Math.random() * 0.2);
  ship.style.animationDuration = `${90 + Math.random() * 50}s`;
  ship.style.animationDelay = `${-Math.random() * 130}s`;
  ship.style.animationDirection = Math.random() < 0.5 ? "normal" : "reverse";
  ship.style.setProperty("--ship-flip", Math.random() < 0.5 ? "-1" : "1");
  ships.push({ element: ship, width, verticalBand });
  document.body.append(ship);
}

function positionShips() {
  const pageWidth = document.documentElement.clientWidth;
  const pageHeight = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);

  for (const ship of ships) {
    const height = ship.width * 102 / 220;
    const maxTop = Math.max(0, pageHeight - height);
    ship.element.style.left = "0";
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

document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) {
    return;
  }

  const seal = event.target.closest(".statement-seal");
  if (
    !(seal instanceof HTMLAnchorElement)
    || event.defaultPrevented
    || event.button !== 0
    || event.metaKey
    || event.ctrlKey
    || event.shiftKey
    || event.altKey
    || window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }

  event.preventDefault();
  if (seal.dataset.opening === "true") {
    return;
  }
  seal.dataset.opening = "true";
  seal.setAttribute("aria-disabled", "true");

  async function openSealAndNavigate() {
    const baseTransform = getComputedStyle(seal).transform;
    let turns = 0;
    const transformAt = (angle, extra = "") => `${baseTransform} rotate(${angle}deg) ${extra}`.trim();

    for (let turn = 0; turn < 3; turn += 1) {
      const nextAngle = turns + 120 + Math.floor(Math.random() * 81);
      await seal.animate(
        [
          { transform: transformAt(turns) },
          { transform: transformAt(nextAngle) }
        ],
        { duration: 200, easing: "ease-in-out", fill: "forwards" }
      ).finished;
      turns = nextAngle;
      await new Promise((resolve) => {
        window.setTimeout(resolve, 50 + Math.floor(Math.random() * 251));
      });
    }

    await seal.animate(
      [
        { transform: transformAt(turns) },
        { transform: transformAt(turns + 360, "scale(1.12)") }
      ],
      { duration: 380, easing: "cubic-bezier(0.25, 0.8, 0.35, 1)", fill: "forwards" }
    ).finished;

    await seal.animate(
      [
        { transform: transformAt(turns + 360, "scale(1.12)"), opacity: 1 },
        { transform: `translate(110vw, -120vh) ${transformAt(turns + 900, "scale(0.18)")}`, opacity: 0 }
      ],
      { duration: 520, easing: "cubic-bezier(0.45, 0, 0.8, 0.2)", fill: "forwards" }
    ).finished;
    window.location.assign(seal.href);
  }

  void openSealAndNavigate();
});

document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) {
    return;
  }

  const projectShip = event.target.closest('.pirate-site[data-theme="pirate"] .project-row');
  if (
    !(projectShip instanceof HTMLAnchorElement)
    || event.defaultPrevented
    || event.button !== 0
    || event.metaKey
    || event.ctrlKey
    || event.shiftKey
    || event.altKey
    || window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }

  event.preventDefault();
  if (projectShip.classList.contains("project-row--sailing-away")) {
    return;
  }

  projectShip.classList.add("project-row--sailing-away");
  window.setTimeout(() => {
    window.location.assign(projectShip.href);
  }, 500);
});

const videoConfirmation = document.querySelector("[data-video-confirmation]");

if (videoConfirmation instanceof HTMLDialogElement) {
  const videoConfirmationStep = videoConfirmation.querySelector("[data-video-confirmation-step]");
  const videoConfirmationTitle = videoConfirmation.querySelector("[data-video-confirmation-title]");
  const videoConfirmationMessage = videoConfirmation.querySelector("[data-video-confirmation-message]");
  const videoConfirmationCancel = videoConfirmation.querySelector("[data-video-cancel]");
  const videoConfirmationContinue = videoConfirmation.querySelector("[data-video-continue]");
  const videoPrompts = [
    {
      title: "Are you sure?",
      message: "You're about to leave this page and open a project video on YouTube.",
      cancel: "No, stay here",
      proceed: "Yes, continue"
    },
    {
      title: "Are you really sure??",
      message: "It is still YouTube. You can stay here and explore the projects instead.",
      cancel: "Actually, I'll stay",
      proceed: "Yes, I'm really sure"
    },
    {
      title: "Please don't.",
      message: "Last chance to change your mind. Do you still want to open the video?",
      cancel: "Fine, I'll stay",
      proceed: "I insist, open it"
    }
  ];
  let pendingVideoUrl = "";
  let videoPromptIndex = 0;

  function showVideoPrompt() {
    const prompt = videoPrompts[videoPromptIndex];
    videoConfirmationStep.textContent = `VIDEO CHECK / ${videoPromptIndex + 1} OF ${videoPrompts.length}`;
    videoConfirmationTitle.textContent = prompt.title;
    videoConfirmationMessage.textContent = prompt.message;
    videoConfirmationCancel.textContent = prompt.cancel;
    videoConfirmationContinue.textContent = prompt.proceed;
  }

  function cancelVideoOpening() {
    pendingVideoUrl = "";
    videoPromptIndex = 0;
    videoConfirmation.close();
  }

  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }

    const videoButton = event.target.closest("[data-video-url]");
    if (!(videoButton instanceof HTMLButtonElement) || videoConfirmation.open) {
      return;
    }

    const videoUrl = videoButton.dataset.videoUrl;
    if (!videoUrl) {
      console.error("A project video button is missing its destination URL.");
      return;
    }

    pendingVideoUrl = videoUrl;
    videoPromptIndex = 0;
    showVideoPrompt();
    videoConfirmation.showModal();
    videoConfirmationCancel.focus();
  });

  videoConfirmationCancel.addEventListener("click", cancelVideoOpening);
  videoConfirmationContinue.addEventListener("click", () => {
    videoPromptIndex += 1;
    if (videoPromptIndex < videoPrompts.length) {
      showVideoPrompt();
      videoConfirmationTitle.focus();
      return;
    }

    const videoUrl = pendingVideoUrl;
    pendingVideoUrl = "";
    videoPromptIndex = 0;
    videoConfirmation.close();
    window.open(videoUrl, "_blank", "noopener,noreferrer");
  });
  videoConfirmation.addEventListener("cancel", () => {
    pendingVideoUrl = "";
    videoPromptIndex = 0;
  });
  videoConfirmation.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      cancelVideoOpening();
    }
  });
  videoConfirmation.addEventListener("click", (event) => {
    if (event.target === videoConfirmation) {
      cancelVideoOpening();
    }
  });
}

const game = document.querySelector("[data-game]");

if (game) {
  const fighter = {
    playerHp: 20,
    enemyHp: 20,
    attack: 4,
    armor: 4,
    round: 0,
    finished: false,
    rolling: false
  };
  const log = game.querySelector("[data-combat-log]");
  const attackButton = game.querySelector("[data-attack]");
  const diceOverlay = game.querySelector("[data-dice-overlay]");
  const attackDie = game.querySelector("[data-attack-die]");
  const attackDieFace = game.querySelector("[data-die-face]");
  const rollHeadline = game.querySelector("[data-roll-headline]");
  const rollDetails = game.querySelector("[data-roll-details]");
  const rollOpponent = game.querySelector("[data-roll-opponent]");
  const gameOverOverlay = game.querySelector("[data-game-over]");
  const gameOverTitle = game.querySelector("[data-game-over-title]");
  const gameOverRetry = game.querySelector("[data-game-retry]");
  const status = game.querySelector("[data-game-status]");
  const playerHp = game.querySelector("[data-player-hp]");
  const enemyHp = game.querySelector("[data-enemy-hp]");
  const playerBar = game.querySelector("[data-player-hp-bar]");
  const enemyBar = game.querySelector("[data-enemy-hp-bar]");
  const rollDuration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 780;
  const resultDuration = 900;
  let rollInterval = 0;
  let rollTimeout = 0;

  function opponentName() {
    if (document.body.dataset.theme === "medieval") {
      return "The Dragon";
    }
    if (document.body.dataset.theme === "cyberpunk") {
      return "The Neon Sentinel";
    }
    return document.body.dataset.theme === "pixel-frontier" ? "The Cave Slime" : "The Pirate Captain";
  }

  function writeLog(message, kind = "") {
    const line = document.createElement("p");
    const count = document.createElement("span");
    count.textContent = String(fighter.round).padStart(2, "0");
    line.className = kind;
    line.append(count);
    const resultLabel = {
      "log-hit": "HIT",
      "log-miss": "MISS",
      "log-damage": "DAMAGE",
      "log-win": "WIN",
      "log-defeat": "DEFEAT"
    }[kind];
    if (resultLabel) {
      const label = document.createElement("strong");
      label.className = "combat-log-result";
      label.textContent = resultLabel;
      line.append(label);
    }
    line.append(document.createTextNode(` ${message}`));
    log.append(line);
    log.scrollTop = log.scrollHeight;
  }

  function stopAttackRoll() {
    window.clearInterval(rollInterval);
    window.clearTimeout(rollTimeout);
    rollInterval = 0;
    rollTimeout = 0;
    attackDie.classList.remove("is-rolling");
    diceOverlay.classList.remove("is-visible", "has-result");
    delete diceOverlay.dataset.result;
  }

  function resolveAttack(playerRoll) {
    fighter.round += 1;
    let playerHit = false;
    let playerDamage = 0;
    if (playerRoll === 1) {
      writeLog("Natural 1. The attack misses.", "log-miss");
    } else if (playerRoll + fighter.attack >= 15) {
      playerHit = true;
      playerDamage = Math.ceil(Math.random() * 6);
      fighter.enemyHp = Math.max(0, fighter.enemyHp - playerDamage);
      writeLog(`d20 ${playerRoll} + ${fighter.attack} hits for ${playerDamage} damage.`, "log-hit");
    } else {
      writeLog(`d20 ${playerRoll} + ${fighter.attack} misses.`, "log-miss");
    }

    let opponentResult = "";
    if (fighter.enemyHp <= 0) {
      fighter.finished = true;
      opponentResult = "ENCOUNTER WON";
      writeLog(`${opponentName()} is down. Encounter over.`, "log-win");
    } else {
      const enemyRoll = Math.ceil(Math.random() * 20);
      if (enemyRoll === 1) {
        opponentResult = `${opponentName()} MISSES`;
        writeLog(`${opponentName()} rolls a natural 1 and misses.`, "log-miss");
      } else if (enemyRoll + 6 >= fighter.armor + 13) {
        const damage = Math.ceil(Math.random() * 6);
        fighter.playerHp = Math.max(0, fighter.playerHp - damage);
        opponentResult = `${opponentName()} DEALS ${damage} DAMAGE`;
        writeLog(`${opponentName()} hits: d20 ${enemyRoll} + 6 deals ${damage}.`, "log-damage");
      } else {
        opponentResult = `${opponentName()} MISSES`;
        writeLog(`${opponentName()} rolls ${enemyRoll} + 6 and misses.`, "log-miss");
      }

      if (fighter.playerHp <= 0) {
        fighter.finished = true;
        opponentResult = "YOU ARE OUT OF HP";
        writeLog("You are out of HP. Encounter over.", "log-defeat");
      }
    }
    rollHeadline.textContent = playerRoll === 1 ? "NATURAL 1 - MISS" : playerHit ? "HIT!" : "MISS";
    rollDetails.textContent = playerDamage > 0 ? `${playerDamage} DAMAGE` : "NO DAMAGE";
    rollOpponent.textContent = opponentResult;
    diceOverlay.dataset.result = playerHit ? "hit" : "miss";
    diceOverlay.classList.add("has-result");
    updateGame();
    rollTimeout = window.setTimeout(() => {
      diceOverlay.classList.remove("is-visible", "has-result");
      fighter.rolling = false;
      updateGame();
    }, resultDuration);
  }

  function updateGame() {
    playerHp.textContent = fighter.playerHp;
    enemyHp.textContent = fighter.enemyHp;
    playerBar.style.width = `${fighter.playerHp * 5}%`;
    enemyBar.style.width = `${fighter.enemyHp * 5}%`;
    const showGameOver = fighter.finished && !fighter.rolling;
    if (showGameOver) {
      const victory = fighter.enemyHp <= 0;
      gameOverTitle.textContent = victory ? `${opponentName()} has been slain` : "You are defeated";
      gameOverRetry.textContent = victory ? "Slay another" : "Try again";
    }
    const gameJustFinished = showGameOver && !gameOverOverlay.classList.contains("is-visible");
    gameOverOverlay.classList.toggle("is-visible", showGameOver);
    gameOverOverlay.setAttribute("aria-hidden", String(!showGameOver));
    if (gameJustFinished) {
      gameOverRetry.focus();
    }
    attackButton.disabled = fighter.finished || fighter.rolling;
    status.textContent = fighter.rolling
      ? "ROLLING"
      : fighter.finished
      ? fighter.enemyHp <= 0 ? "PLAYER WINS" : "ENCOUNTER OVER"
      : "READY";

    for (const button of game.querySelectorAll("[data-stat]")) {
      const stat = button.dataset.stat;
      const other = stat === "attack" ? "armor" : "attack";
      const step = Number(button.dataset.step);
      const current = fighter[stat];
      button.disabled = fighter.finished || fighter.rolling || current + step < 2 || current + step > 6 || fighter[other] - step < 2 || fighter[other] - step > 6;
    }

    for (const stat of ["attack", "armor"]) {
      game.querySelector(`[data-stat-value="${stat}"]`).textContent = fighter[stat];
    }
  }

  function resetGame(focusAttack = false) {
    stopAttackRoll();
    fighter.playerHp = 20;
    fighter.enemyHp = 20;
    fighter.attack = 4;
    fighter.armor = 4;
    fighter.round = 0;
    fighter.finished = false;
    fighter.rolling = false;
    attackDieFace.textContent = "20";
    rollHeadline.textContent = "";
    rollDetails.textContent = "";
    rollOpponent.textContent = "";
    gameOverTitle.textContent = "";
    log.replaceChildren();
    writeLog("Choose a loadout, then start the encounter.");
    updateGame();
    if (focusAttack) {
      attackButton.focus();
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

    if (event.target.closest("[data-attack]") && !fighter.finished && !fighter.rolling) {
      const playerRoll = Math.ceil(Math.random() * 20);
      fighter.rolling = true;
      updateGame();
      diceOverlay.classList.add("is-visible");
      diceOverlay.classList.remove("has-result");
      delete diceOverlay.dataset.result;
      if (rollDuration > 0) {
        attackDie.classList.remove("is-rolling");
        void attackDie.offsetWidth;
        attackDie.classList.add("is-rolling");
        rollInterval = window.setInterval(() => {
          attackDieFace.textContent = String(Math.ceil(Math.random() * 20));
        }, 65);
        rollTimeout = window.setTimeout(() => {
          window.clearInterval(rollInterval);
          rollInterval = 0;
          attackDie.classList.remove("is-rolling");
          attackDieFace.textContent = String(playerRoll);
          resolveAttack(playerRoll);
        }, rollDuration);
      } else {
        attackDieFace.textContent = String(playerRoll);
        resolveAttack(playerRoll);
      }
      return;
    }

    const retryButton = event.target.closest("[data-game-retry]");
    if (retryButton || event.target.closest("[data-reset]")) {
      resetGame(Boolean(retryButton));
    }

  });

  updateGame();
}

for (const browserGame of document.querySelectorAll("[data-browser-game]")) {
  const launchButton = browserGame.querySelector("[data-browser-game-launch]");
  const frameContainer = browserGame.querySelector("[data-browser-game-frame]");
  const gameStatus = browserGame.querySelector("[data-browser-game-status]");
  const playerForm = browserGame.querySelector("[data-browser-game-player-form]");
  const playerNameInput = browserGame.querySelector("#fruit-leaderboard-name");
  const leaderboardList = browserGame.querySelector("[data-browser-game-leaderboard-list]");
  const leaderboardStatus = browserGame.querySelector("[data-browser-game-leaderboard-status]");
  const playerNameStorageKey = "fruit-collector-player-name";
  const playerIdStorageKey = "fruit-collector-player-id";
  const finalScoreMessagePrefix = "fruit-collector-final-score:";
  const config = window.fruitCollectorLeaderboardConfig || {};
  const rawSupabaseUrl = typeof config.supabaseUrl === "string" ? config.supabaseUrl.trim() : "";
  const supabasePublishableKey = typeof config.supabasePublishableKey === "string"
    ? config.supabasePublishableKey.trim()
    : "";
  let supabaseUrl = "";
  if (rawSupabaseUrl) {
    try {
      const parsedUrl = new URL(rawSupabaseUrl);
      if (parsedUrl.protocol === "https:" && parsedUrl.pathname === "/" && !parsedUrl.search && !parsedUrl.hash) {
        supabaseUrl = parsedUrl.origin;
      }
    } catch (error) {
      console.error("Invalid Supabase URL for the Fruit Collector leaderboard.", error);
    }
  }
  const hasLeaderboardConfig = Boolean(supabaseUrl && supabasePublishableKey);
  const hasAnyLeaderboardConfig = Boolean(rawSupabaseUrl || supabasePublishableKey);
  const configurationMessage = hasAnyLeaderboardConfig
    ? "Supabase settings are incomplete or invalid. Check leaderboard-config.js."
    : "Connect a free Supabase project to enable worldwide scores.";
  let pendingScore = null;
  let frame;

  function createPlayerId() {
    const bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  function getPlayerId() {
    let playerId = window.localStorage.getItem(playerIdStorageKey);
    if (!/^[\da-f]{8}-([\da-f]{4}-){3}[\da-f]{12}$/i.test(playerId || "")) {
      playerId = createPlayerId();
      window.localStorage.setItem(playerIdStorageKey, playerId);
    }
    return playerId;
  }

  function renderLeaderboard(entries) {
    leaderboardList.replaceChildren();
    for (const [index, entry] of entries.entries()) {
      if (
        typeof entry.username !== "string"
        || !Number.isSafeInteger(entry.score)
        || entry.score < 1
        || typeof entry.achieved_at !== "string"
        || !Number.isFinite(Date.parse(entry.achieved_at))
      ) {
        throw new TypeError("The leaderboard returned an invalid score entry.");
      }

      const item = document.createElement("li");
      const rank = document.createElement("span");
      const username = document.createElement("span");
      const score = document.createElement("strong");
      const date = document.createElement("time");
      rank.className = "browser-game-leaderboard-rank";
      username.className = "browser-game-leaderboard-name";
      score.className = "browser-game-leaderboard-score";
      date.className = "browser-game-leaderboard-date";
      rank.textContent = String(index + 1).padStart(2, "0");
      username.textContent = entry.username;
      score.textContent = String(entry.score);
      date.dateTime = entry.achieved_at;
      date.textContent = new Intl.DateTimeFormat(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
        timeZone: "UTC"
      }).format(new Date(entry.achieved_at));
      item.append(rank, username, score, date);
      leaderboardList.append(item);
    }

    if (entries.length === 0) {
      const emptyState = document.createElement("li");
      emptyState.className = "browser-game-leaderboard-empty";
      emptyState.textContent = "No scores yet. Be the first to play.";
      leaderboardList.append(emptyState);
    }
  }

  async function loadLeaderboard() {
    const response = await window.fetch(
      `${supabaseUrl}/rest/v1/fruit_collector_leaderboard?select=username,score,achieved_at&order=score.desc,achieved_at.asc&limit=10`,
      {
        cache: "no-store",
        headers: {
          apikey: supabasePublishableKey
        }
      }
    );
    if (!response.ok) {
      throw new Error(`Leaderboard request failed with status ${response.status}.`);
    }

    const entries = await response.json();
    if (!Array.isArray(entries) || entries.length > 10) {
      throw new TypeError("The leaderboard response has an invalid shape.");
    }
    renderLeaderboard(entries);
    return entries.length;
  }

  async function submitScore(score) {
    const storedUsername = window.localStorage.getItem(playerNameStorageKey);
    if (!hasLeaderboardConfig) {
      pendingScore = score;
      leaderboardStatus.textContent = configurationMessage;
      return;
    }
    const username = storedUsername ? storedUsername.trim() : "";
    const usernameLength = [...username].length;
    if (usernameLength < 1 || usernameLength > 24) {
      pendingScore = score;
      leaderboardStatus.textContent = "Choose a name above to put this score on the board.";
      playerNameInput.focus();
      return;
    }

    leaderboardStatus.textContent = "Sending your score to the global board…";
    let response;
    try {
      response = await window.fetch(`${supabaseUrl}/rest/v1/rpc/submit_fruit_collector_score`, {
        method: "POST",
        headers: {
          apikey: supabasePublishableKey,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          p_player_id: getPlayerId(),
          p_username: username,
          p_score: score
        })
      });
      if (!response.ok) {
        throw new Error(`Score submission failed with status ${response.status}.`);
      }
    } catch (error) {
      console.error("Could not submit the Fruit Collector score.", error);
      pendingScore = score;
      leaderboardStatus.textContent = "Could not submit your score. Check the connection and try again.";
      return;
    }

    pendingScore = null;
    try {
      const count = await loadLeaderboard();
      leaderboardStatus.textContent = count
        ? `Score recorded for ${username}.`
        : "Score sent, but the leaderboard is currently empty.";
    } catch (error) {
      console.error("Score was submitted, but the leaderboard could not be refreshed.", error);
      leaderboardStatus.textContent = "Score submitted, but the leaderboard could not refresh.";
    }
  }

  const savedPlayerName = window.localStorage.getItem(playerNameStorageKey);
  if (savedPlayerName) {
    playerNameInput.value = savedPlayerName;
  }

  playerForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const username = playerNameInput.value.trim();
    const usernameLength = [...username].length;
    if (usernameLength < 1 || usernameLength > 24) {
      leaderboardStatus.textContent = "Choose a name between 1 and 24 characters.";
      playerNameInput.focus();
      return;
    }

    window.localStorage.setItem(playerNameStorageKey, username);
    if (!hasLeaderboardConfig) {
      leaderboardStatus.textContent = `Name saved in this browser. ${configurationMessage}`;
      return;
    }

    leaderboardStatus.textContent = "Name saved. Finish a run to submit your score.";
    if (pendingScore !== null) {
      void submitScore(pendingScore);
    }
  });

  if (hasLeaderboardConfig) {
    void loadLeaderboard().catch((error) => {
      console.error("Could not load the Fruit Collector leaderboard.", error);
      leaderboardStatus.textContent = "Could not load global scores. Reload the page to try again.";
    });
  } else {
    leaderboardStatus.textContent = configurationMessage;
    const unavailableMessage = document.createElement("li");
    unavailableMessage.className = "browser-game-leaderboard-empty";
    unavailableMessage.textContent = "Global scores will appear here.";
    leaderboardList.replaceChildren(unavailableMessage);
  }

  window.addEventListener("message", (event) => {
    if (!frame || event.origin !== window.location.origin || event.source !== frame.contentWindow) {
      return;
    }
    if (typeof event.data !== "string" || !event.data.startsWith(finalScoreMessagePrefix)) {
      return;
    }

    const score = Number(event.data.slice(finalScoreMessagePrefix.length));
    if (!Number.isSafeInteger(score) || score < 0 || score > 1000000) {
      console.warn("Ignored invalid Fruit Collector final score.");
      return;
    }
    if (score > 0) {
      void submitScore(score);
    }
  });

  launchButton.addEventListener("click", () => {
    if (!frame) {
      frame = document.createElement("iframe");
      frame.title = "Fruit Collector, playable Pygame edition";
      frame.loading = "lazy";
      frame.allow = "fullscreen";
      frame.allowFullscreen = true;
      frame.addEventListener("load", () => {
        gameStatus.textContent = "Game page opened. Waiting for the Pygame runtime; click inside once the game appears.";
      });
      frameContainer.replaceChildren(frame);
    }

    frame.src = launchButton.dataset.gameSrc;
    gameStatus.textContent = "Loading the Pygame runtime. The first launch may take a moment.";
  });
}
