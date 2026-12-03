# akaviri-katana — personal field log

A static, three-page portfolio for the SITE 1101 personal website project. The default look is a deliberately over-decorated early-2000s pirate-radio site: loud royal-blue sea tiles, bruised periwinkle accents, old-print IM Fell and typewriter lettering, scroll-attached animated waves, two or three randomly placed ships, scrolling ship's radio, and a digital cargo manifest. The fixed theme jar switches to a contrasting moonlit-fantasy look with a centered page shrink that reveals a slimmer, ornate glass jar against a richly layered stationary nebula-and-starlight sky, a stronger shake, a slightly gentler Y-axis spin, and a scene swap during the spin. The jar and page keep a fixed scale ratio and move as one composition while the sky remains still; the jar scales into view without changing position or fading, then the page returns to the top as it zooms back over the jar. The switch updates selected copy and the duel opponent, and remembers the selection across pages. Public projects link to their original repositories; no copyrighted media or pirated downloads are hosted here.

## Pages

- `index.html` — home page, profile image, course context, and project index.
- `about.html` — course-based profile and a playable browser remix of the public Python combat prototype.
- `projects.html` — two visibly separate sections: three generic SITE 1101 project slots, followed by two public GitHub projects (D&D Fighter, a Python dice-fighting prototype, and Fruit Collector, playable in-browser through a Pygbag build of the original Pygame source).
- `404.html` — themed page for unknown routes on GitHub Pages, also linked from each page footer.

## Run locally

Serve the repository over HTTP (for example, `python -m http.server 8000`) and open `http://localhost:8000`. The embedded Pygame build uses Pygbag's Python 3.11 runtime from its 0.8 archive and needs an internet connection. Its loader fetches Pygame wheels from the corresponding raw GitHub archive to avoid a compressed `Content-Length` mismatch on GitHub Pages. `games/fruit-collector-web/main.py` is a browser-adapted copy; the linked upstream game source remains unchanged.

On GitHub Pages, any unrecognized path (for example, `/blabla`) automatically displays `404.html`. The themed footer link opens the page directly for a quick preview.

## Global leaderboard setup

The global Fruit Collector leaderboard uses Supabase's free plan; GitHub Pages cannot safely accept global score submissions by itself.

1. Create a Supabase project on the Free plan. No paid plan is needed for this setup.
2. In the Supabase SQL Editor, run `supabase/fruit-collector-leaderboard.sql`.
3. Copy the project's URL and **publishable** API key into `leaderboard-config.js`. Do not put a secret key or legacy `service_role` key in browser code.
4. Publish the site and reload `projects.html`.

Players enter only a display name. A random browser ID is generated automatically, the database adds the score date, and the leaderboard does not request or display location. Names, scores, and dates are public. This username-only board is casual: scores come from the browser game and can be spoofed. Clearing browser storage creates a new player ID.

## Before submitting

1. Replace the generic Project 1–3 entries with the actual titles, descriptions, and images.
2. Publish the site with GitHub Pages and include the full exported development chat as required by the course brief.

The site links to the public source for the Python duel and the GitHub profile. No email address is published.
