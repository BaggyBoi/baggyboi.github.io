# Personal portfolio

A Vite, React, TypeScript, and Tailwind CSS portfolio for the SITE 1101
individual project. It includes Home, About, and Projects pages, an interactive
learning/skill tree, and a browser showcase for Low-Effort Python Game 2 and its score leaderboard.

## Run locally

```bash
npm install
npm run dev
```

Create a production build with `npm run build`, then preview it with
`npm run preview`.

## Pages and structure

- `src/pages/` contains the Home, About, and Projects routes.
- `src/components/layout/` contains the shared navigation and footer.
- `src/components/jar/` and `src/context/ThemeJarContext.tsx` provide the
  optional ship-in-a-jar view, shake animation, and rotating theme state.
- `src/components/about/SkillTree.tsx` provides the interactive learning log.
- `src/components/projects/PythonGameWidget.tsx` hosts the Pygbag browser build
  of the original Python game and the top-five score leaderboard.
- `src/lib/supabaseClient.ts` initializes Supabase when its public environment
  variables are configured.
- `src/data/portfolioData.ts` holds the editable portfolio content and
  four-theme copy dictionary.
- `games/low-effort-python-game-2/` contains the original Python source and
  assets; `public/low-effort-python-game-2/` contains its Pygbag browser build.
  When regenerating, serve Pygbag's compressed archive as `.bin` and update its
  generated `platform.fopen` filename; Vite otherwise transparently decompresses
  `.gz` files before Pygbag reads them. The generated BrowserFS script reference
  is also removed because the 0.9.3 CDN no longer provides that file; the
  runtime may still log a harmless BrowserFS warning for an unused hook
  ([upstream issue](https://github.com/pygame-web/pygbag/issues/227)). The
  loading overlay is hidden before the original, non-terminating game loop
  starts so it does not cover gameplay.
- `supabase/fruit-collector-leaderboard.sql` documents the leaderboard schema
  already present in the repository.

Routes use `HashRouter`, and `vite.config.ts` sets `base: './'` for relative
assets when publishing to GitHub Pages.

## Personalize before publishing

Update the draft name, introduction, background, coursework, activities, and
project descriptions in `src/data/portfolioData.ts`. Add your profile photo
under `public/images/` and set `profileImage` to its path; until then the page
shows its built-in portrait placeholder without requesting a missing file.
Replace the first three project placeholder images with your own photos or
screenshots. Project 4 links to the original
[Low-Effort Python Game 2 repository](https://github.com/BaggyBoi/low-effort-python-game-2)
and runs the original Python game in the browser through Pygbag, preserving its
arrow-key controls and per-frame movement. The leaderboard uses
`public.fruit_collector_leaderboard` and the
`submit_fruit_collector_score` RPC defined in
`supabase/fruit-collector-leaderboard.sql`. Apply that SQL in your Supabase
project before enabling live scores.

Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` plus the
Supabase publishable anon key. Never use a service-role key in the browser. If
the public Supabase variables are not configured, scores are saved locally in
the current browser and are not shared across devices.

The portfolio supports the Pirate, Child, Cyberpunk, and Fantasy themes, each
with its own copy and visual styling.

## Deploy to GitHub Pages

The workflow in `.github/workflows/deploy.yml` builds the site and deploys
`dist/` whenever `main` is updated (or when started manually from the Actions
tab). This user-site repository will be published at
[`https://baggyboi.github.io/`](https://baggyboi.github.io/). In repository
**Settings → Pages**, set the source to **GitHub Actions**.
To enable the shared Supabase leaderboard on the published site, add repository
Actions variables named `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under
**Settings → Secrets and variables → Actions → Variables**. The publishable
anon key is intended for browser use; never add a service-role key. If those
variables are absent, the deployed site falls back to browser-local scores.

## Export the Copilot chat for submission

In VS Code's Chat view, right-click the chat background and choose **Copy All**.
Paste the copied Markdown into a new `.md` file and save it with your assignment
submission. The **Chat: Export Chat...** command exports JSON rather than
Markdown. See the [VS Code session history documentation](https://code.visualstudio.com/docs/agents/run/sessions/session-history)
for the current chat copy/export options.
