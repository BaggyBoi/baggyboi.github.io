# akaviri-katana — personal field log

A static, three-page portfolio for the SITE 1101 personal website project. The default look is a deliberately over-decorated early-2000s pirate-radio site: loud royal-blue sea tiles, bruised periwinkle accents, old-print IM Fell and typewriter lettering, scroll-attached animated waves, two or three randomly placed ships, scrolling ship's radio, and a digital cargo manifest. The fixed theme jar switches to a contrasting moonlit-fantasy look with a centered page shrink that reveals a slimmer, ornate glass jar against a richly layered stationary nebula-and-starlight sky, a stronger shake, a slightly gentler Y-axis spin, and a scene swap during the spin. The jar and page keep a fixed scale ratio and move as one composition while the sky remains still; the jar scales into view without changing position or fading, then the page returns to the top as it zooms back over the jar. The switch updates selected copy and the duel opponent, and remembers the selection across pages. Public projects link to their original repositories; no copyrighted media or pirated downloads are hosted here.

## Pages

- `index.html` — home page, profile image, course context, and project index.
- `about.html` — course-based profile and a playable browser remix of the public Python combat prototype.
- `projects.html` — two visibly separate sections: three generic SITE 1101 project slots, followed by two public GitHub projects (D&D Fighter, a Python dice-fighting prototype, and Fruit Collector, playable in-browser through a Pygbag build of the original Pygame source).

## Run locally

Serve the repository over HTTP (for example, `python -m http.server 8000`) and open `http://localhost:8000`. The embedded Pygame build uses Pygbag's Python 3.11 runtime from its 0.8 archive and needs an internet connection. Its loader fetches Pygame wheels from the corresponding raw GitHub archive to avoid a compressed `Content-Length` mismatch on GitHub Pages. `games/fruit-collector-web/main.py` is a browser-adapted copy; the linked upstream game source remains unchanged. The high score is displayed outside the game canvas and saved in the current browser's local storage.

## Before submitting

1. Replace the generic Project 1–3 entries with the actual titles, descriptions, and images.
2. Publish the site with GitHub Pages and include the full exported development chat as required by the course brief.

The site links to the public source for the Python duel and the GitHub profile. No email address is published.
