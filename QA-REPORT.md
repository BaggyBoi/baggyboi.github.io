# Full-Site Visual QA Report

Generated: 2026-12-11T14:25:47.970Z

## Sweep

- Themes: pirate, fantasy (RPG), cyberpunk, child (scrapbook), phosphor
- Routes: home, about, projects, game, 404 (unknown routes intentionally render Home; there is no dedicated 404 page)
- Viewports: 360, 390, 768, 1024, 1280, 1440, 1920, 2560px
- Captured screenshots: 209
- Automated findings: 14
- Main page screenshots: qa-screenshots/<theme>/<page>-<width>.png
- Accessibility: axe-core WCAG 2.1 A/AA checks; 0 violations on the portfolio UI (third-party game iframe excluded)
- Layout checks: no horizontal overflow, clipped content, squeezed copy, or fixed-control clipping across the matrix

## Findings

| Theme | Page/state | Viewport | Finding | Evidence/details |
|---|---|---:|---|---|
| pirate | game | 1280px | game console warning | Unrecognized feature: 'monetization'. |
| pirate | game | 1280px | game console warning | Unrecognized feature: 'xr'. |
| pirate | game | 1280px | game console warning | Allow attribute will take precedence over 'allowfullscreen'. |
| pirate | game | 1280px | game console warning | Connection: Wired |
| pirate | game | 1280px | game console warning |    == FLAGS : is_mobile(false) dev=false debug_user=false debug_mobile=false ==     |
| pirate | game | 1280px | game console warning | ======= IFRAME ========= |
| pirate | game | 1280px | game console warning | vtx font: 411 / 52 = 3  Cols: 132 Cons: 10 |
| pirate | game | 1280px | game console warning | terminal 132 52 {url: https://pygame-web.github.io/cdn/0.9.3/xtermjsixel/xterm-addon-image-worker.js, sixelSupport: true} |
| pirate | game | 1280px | game console warning | NO ume unlocker, safari == false |
| pirate | game | 1280px | game console warning | TODO: user defined canvas |
| pirate | game | 1280px | game console warning | Loading python interpreter from https://pygame-web.github.io/cdn/0.9.3/cpython312/main.js |
| pirate | game | 1280px | game console warning | Event "focus" queued : too early |
| pirate | game | 1280px | game runtime stuck loading | Loading, please wait ... |
| pirate | game | 1280px | game score UI simulated | Sent the iframe's documented final-score message to verify the host score result and leaderboard form. |

## Bugs found and fixed

| Theme | Page | Viewport | Root cause | Fix | Before / after proof | Commit |
|---|---|---|---|---|---|---|
| Fantasy (RPG) | Projects leaderboard | All audited widths | A later shared token block replaced the RPG palette's intended light text token with dark purple; ranks after third inherited it. | Restored Fantasy theme tokens to its intended dark-panel/light-text palette. | qa-screenshots/before-fantasy-leaderboard-1440.png; qa-screenshots/fantasy/projects-1440.png | 610d3ff |
| Fantasy (RPG) | Projects heading | 1280px and narrower | The title and summary shared a flex row without a minimum width for the summary. | Added a responsive grid with a 24ch minimum summary column and a stacked narrow layout. | qa-screenshots/fantasy/projects-1280.png | 610d3ff |
| Pirate | Projects heading | All audited widths | The title was forced to one line while the adjacent summary was allowed to shrink. | Let the title wrap and put the summary on its own line with a readable line length. | qa-screenshots/before-pirate-projects-1440.png; qa-screenshots/pirate/projects-1440.png | 610d3ff |
| Child (scrapbook) | Wordmark and buttons | All audited widths | Two foreground colors missed WCAG AA contrast by less than 0.15:1. | Darkened the wordmark and button colors slightly while preserving the palette. | qa-screenshots/child/home-390.png | 610d3ff |
| Phosphor | Projects group summary | All audited widths | Shared muted text color was too dim against the phosphor panel. | Used the theme's readable dim-green token. | qa-screenshots/phosphor/projects-1440.png | 610d3ff |
| All themes | Header wordmark | All audited widths | An aria-label added an extra word not present in the visible link text, failing label-in-name. | Removed the redundant aria-label; visible brand text names the link. | qa-screenshots/pirate/home-1280.png | 610d3ff |
| Child (scrapbook) | Home hero at 360/390/768px | 360px, 390px, and 768px | Decorative SVG artwork overlapped the narrow hero copy and crossed the paragraph at tablet width. | Hide the nonessential doodle layer below 800px. | qa-screenshots/child/home-390.png; qa-screenshots/child/home-768.png | 159a4c9 |
| Phosphor | Home About action | All audited widths | A generic aria-label did not match the terminal command substituted by the theme. | Let the visible command provide the accessible name in Phosphor. | qa-screenshots/phosphor/home-768.png | 610d3ff |

## Remaining external-runtime findings and intentional behavior

- The embedded Pygbag runtime stayed on its Loading screen for 20 seconds in the final sweep. A prior isolated run logged BrowserFS not found, and its external BrowserFS request returns 404; this prevented native game start here. Pygbag documents BrowserFS as a filesystem backend; the request is upstream-hosted. See [Pygbag internals](https://pygame-web.github.io/wiki/pygbag-internals/) and [upstream issue 228](https://github.com/pygame-web/pygbag/issues/228).
- The game's Pygbag status #infobox was reported at 1.67:1 contrast (blue text on green) during an isolated iframe axe run. The page-wide axe sweep excludes that third-party iframe because it navigates during load.
- The score result panel was verified by sending the iframe's documented final-score message and captured as game-over-ui-1280.png. This checks the host UI contract; it is not a naturally completed game run.
- The Pygbag runtime emits browser-feature and deprecated-audio warnings. Unknown routes intentionally render Home. The jar stage intentionally clips its enlarged scene; page document width stayed within every tested viewport, and long leaderboard names intentionally ellipsize.

## Screenshots and diagnostics

The 209-capture matrix is retained locally under qa-screenshots; selected before/after and state screenshots are committed. See qa-sweep-results.json for per-viewport findings.
