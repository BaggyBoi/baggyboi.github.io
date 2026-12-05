# Personal portfolio

A Vite, React, TypeScript, and Tailwind CSS portfolio for the SITE 1101
individual project. It includes Home, About, and Projects pages, an interactive
learning/skill tree, and a browser showcase for the Fruit Collector game.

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
- `src/components/projects/GameShowcase.tsx` hosts the exported game and a
  placeholder for the Supabase top-five leaderboard.
- `src/data/portfolioData.ts` holds the editable portfolio content and
  four-theme copy dictionary.
- `public/` contains static images and the browser build of Fruit Collector.
- `supabase/fruit-collector-leaderboard.sql` documents the leaderboard schema
  already present in the repository.

Routes use `HashRouter`, and `vite.config.ts` sets `base: './'` for relative
assets when publishing to GitHub Pages.

## Personalize before publishing

Update the draft name, introduction, background, coursework, activities, and
project descriptions in `src/data/portfolioData.ts`. Add your profile photo at
`public/images/profile.jpg`; replace the first three project placeholder images
with your own photos or screenshots. The existing game in
`games/fruit-collector-web/` is the available Project 4 source (there is no
`low-effort-python-game-2/` directory in this workspace).

The game export under `public/game/` uses the Pygbag browser runtime. The
leaderboard panel is a UI placeholder only; connect it to Supabase before
expecting scores to load or submit. Its existing table is
`public.fruit_collector_leaderboard` with `player_id` (uuid), `username` (text),
`score` (integer), and `achieved_at` (timestamptz).

The four theme-copy sets are groundwork for later visual themes; this initial
version uses one shared visual design.
