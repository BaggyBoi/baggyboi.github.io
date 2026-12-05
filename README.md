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
- `src/components/projects/PythonGameWidget.tsx` hosts a playable browser
  mini-version and the top-five score leaderboard.
- `src/lib/supabaseClient.ts` initializes Supabase when its public environment
  variables are configured.
- `src/data/portfolioData.ts` holds the editable portfolio content and
  four-theme copy dictionary.
- `public/` contains static images used by the browser game.
- `supabase/fruit-collector-leaderboard.sql` documents the leaderboard schema
  already present in the repository.

Routes use `HashRouter`, and `vite.config.ts` sets `base: './'` for relative
assets when publishing to GitHub Pages.

## Personalize before publishing

Update the draft name, introduction, background, coursework, activities, and
project descriptions in `src/data/portfolioData.ts`. Add your profile photo at
`public/images/profile.jpg`; replace the first three project placeholder images
with your own photos or screenshots. Project 4 links to the original
[Low-Effort Python Game 2 repository](https://github.com/BaggyBoi/low-effort-python-game-2)
and includes a browser mini-version based on its fruit-catching gameplay. The
leaderboard uses `public.fruit_collector_leaderboard` and the
`submit_fruit_collector_score` RPC defined in
`supabase/fruit-collector-leaderboard.sql`. Apply that SQL in your Supabase
project before enabling live scores.

Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` plus the
Supabase publishable anon key. Never use a service-role key in the browser. If
the public Supabase variables are not configured, scores are saved locally in
the current browser and are not shared across devices.

The portfolio supports the Pirate, Child, Cyberpunk, and Fantasy themes, each
with its own copy and visual styling.
