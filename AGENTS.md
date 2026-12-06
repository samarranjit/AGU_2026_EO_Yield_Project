<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Web poster: notes for agents

Interactive, scroll-driven version of the AGU 2026 poster IN51C-2048 ("Evaluating Geospatial Foundation Model for
Transferable Subfield-Scale Crop Yield Prediction (For Soybeans)"). Visitors reach it by scanning the QR code on the
printed poster, so **phones come first**; desktop is a secondary layout.

## Source of truth

- Content must match the printed poster `../EO_yield_prediction.pptx` (44 × 32 in). Do not add claims or numbers
  that are not on the poster; every number lives in `lib/story.ts` (`STATS`) or `lib/barc.json`.
- One deliberate wording difference: the poster labels the unseen-year R² (0.81 / 0.78) as "Prithvi-EO-2.0"; the web
  labels it "Prithvi-EO + soil & weather", which is the model that produced it. Keep it unless the authors say otherwise.

## How it works

- `components/Story.tsx` is the engine: a tall spacer drives a fixed stage; each chapter gets a progress value `p`
  (0..1) that every animation reads. Scrolling is stepped: one wheel tick, swipe (up, or left on tracks) or arrow key
  tweens to the next resting point (`stops` in `lib/story.ts`). Transition time: ~1.2 s within a section, up to
  ~2.2 s between sections (`dur` in `Story.tsx`).
- Chapters (`lib/story.ts`, `CHAPTERS`): hero (title, then introduction) · 1 Data · 2 Model · 3 Study area ·
  4 Results · 5 Next steps · end (conclusion, then contact & acknowledgement).
- Data, Model and Results are horizontal tracks (`components/Pager.tsx`, `HTrack`): vertical scrolling glides them
  sideways one slide per step. `TRACKS` in `lib/story.ts` sets each track's progress range and slide count; stops are
  generated from it. Each slide reads `useActive(idx, k)` to animate when it is centred.
- Results is one section of three questions, two slides each (`components/chapters/Results.tsx`):
  Q1 unseen years · Q2 new states · Q3 measured yield (BARC).
- The vine (`Stem.tsx`, `Branch.tsx`, `Leaves.tsx`) is the theme: keep it. On phones the stem runs down the left edge
  and the node sits at the vertical centre, level with the centred card.
- Section colours follow the poster (`SECTION` in `lib/story.ts`): Data teal, Model green, Study area olive, Results
  orange, Next steps purple. Base palette: forest `#1E4636`, stone `#CFC6B3`, copper `#A4552A` (one headline per screen).
- `prefers-reduced-motion` switches to a plain reading layout (`flow` in the context); keep it working.

## Layout rules (phones)

- Cards hug their content (`height: fit-content`, centred with auto margins) and never exceed the screen
  (`maxHeight` from `geo()`). Figures get explicit, screen-height-aware sizes (`clamp(…vh…)`) so nothing stretches.
- Figures must never be cropped: use `object-fit: contain`, no zoom/parallax on maps or plots, and keep aspect ratios
  (the 5-state map uses `aspect-ratio: 1910 / 2464` so its state labels stay in place).
- Phone-only figure variants: `scatter-2024-m.webp`, `scatter-2025-m.webp` (larger axis text) and `conus-m.webp`
  (cropped to the trained and test states). Regenerate with `python3 scripts/make_figures.py` (from this folder).
- `globals.css` is mobile-first: base rules are phones; `@media (min-width: 821px)` restores the desktop frame;
  `(max-height: 760px)` / `(max-height: 700px)` trim the tallest slides for short phones (footnotes hidden on
  iPhone SE class screens).

## Verifying a change

Build and serve (`npm run build && npx next start -p 3000`), then step through every resting point on emulated touch
phones and check that no card overflows. The scratch scripts used so far (recreate if missing):
- step through all stops with touch swipes and screenshot each: Playwright, viewport 390×844, `has_touch`, one
  synthetic swipe per step, ~2.7 s wait per step (transitions are slow on purpose);
- overflow check: for each `.panel`, `scrollHeight` must not exceed `clientHeight` (a few px over on Study area /
  Next steps is the entrance animation, not clipping).
Check at least 360×740, 375×667, 390×844 and 430×932, plus 1440×900 desktop.

## Change log

- **Matched to the printed poster** (Dec 2026): title "(For Soybeans)", three affiliations, contact
  samarranjit@txstate.edu, poster introduction (shortened), Ohio map 2024, county results 2024 (5 trained states
  R² 0.86, Ohio 0.58, South Dakota 0.57), evaluation strategy table, poster conclusion, next-steps wording.
- **Mobile-first rebuild**: new stylesheet; Data (5 slides) and Model (6 slides) as horizontal scroll-driven tracks
  with step counter and progress line; swipe left also advances.
- **Results merged** into one section with a bold question per slide (was three sub-sections 4a/4b/4c).
- **Cards centred** vertically on phones and sized to their content; images enlarged to fill cards; no cropping.
- **Slower transitions** between sections; same sideways motion in every multi-step section.
- **Section labels** larger and in the poster's section colours.
- **Conclusion** on its own card; contact and acknowledgement on a second card; QR code removed from the page.
- **Top navbar** (`components/Nav.tsx`): mark + title; phones show the current section and a menu of all sections, desktop (≥821 px) shows the sections inline. Replaces the dot rail, bottom progress line and reading-mode select. Cards sit below it: `navH()` in `lib/story.ts` (52 px phone / 58 px desktop) feeds `geo()` and `anchorOf()`; CSS uses `--nav-h`.
- Favicon: `app/icon.svg` (crop + satellite); `favicon.ico` removed.
- Removed: `Unseen.tsx`, `States.tsx`, `Barc.tsx` (replaced by `Results.tsx`) and the vertical pager.
- Known limitation: the site runs only on the lab machine; the printed QR code needs a public deployment to work for
  visitors.
