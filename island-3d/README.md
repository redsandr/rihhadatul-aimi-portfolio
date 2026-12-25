# Rihhadatul Aimi | Portfolio

A portfolio you play. Visitors land on a small 3D island, walk an auditor between six stands, solve a short puzzle at each, and see the evidence behind six claims about Sebas's work. Everything is also on a normal reading page at `#/read`.

## Local development

Requires Node 22+. Run `npm ci`, then `npm run dev`. `npm run build` produces `dist/`; follow it with `python scripts/test_asset_paths.py` to check that asset paths work at both the Vercel root and the GitHub Pages repository path. GitHub Actions deploys to GitHub Pages on changes to `main`. Vercel uses the Vite preset, `npm run build`, and the `dist` output directory.

## Where things are

| Path | What it holds |
|---|---|
| `src/content.js` | All facts, links, limits, job history and dialogue. Edit text here; the game and the reading page both use it. |
| `src/Game.jsx` | Title screen, HUD, panels and dialogue |
| `src/Read.jsx` | The reading page, also used when WebGL 2 isn't available |
| `src/puzzles.jsx` | The six puzzles, shared by both |
| `src/world/World.js` | Movement, camera, light and input |
| `src/world/scenery.js` | The island: stands, trees, water, sizes and positions |
| `src/world/kit.js` | Clay materials, basic shapes and characters |
| `src/progress.js` | Progress saved in the visitor's browser |

To add a claim, add an entry to `claims`, a puzzle to `puzzles`, a position to `STATIONS`, and an icon to `glyphs` in `Game.jsx`.

Old links (`#work`, `#cv`, `#/case/rag` and similar) open the matching section of the reading page.

## Media and CVs

Original media in `asset/` stays local and is ignored by Git. `python scripts/prepare_media.py` rebuilds most compressed copies (Pillow and imageio-ffmpeg). `scripts/prepare_artstation.py` downloads images from the owner's two ArtStation posts, and `scripts/prepare_case_study.py` prepares the RAG screenshot. `french-revolution.webp` comes from `asset/`, the campaign images from the 2026 portfolio PDF, and the fskill screenshots from the `fskill-showcase` repository. `island.webp` and `share.jpg` are captures of the game.

Run `python scripts/build_cvs.py` (ReportLab) to regenerate the three PDFs in `public/cv/`. Check the text before using a CV for an application.
