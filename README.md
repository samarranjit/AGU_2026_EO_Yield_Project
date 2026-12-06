# Prithvi-EO soybean yield · interactive poster (version 0)

A scroll-driven web version of the AGU 2026 poster IN51C-2048 ("Evaluating Geospatial Foundation Model for
Transferable Subfield-Scale Crop Yield Prediction"). It uses the poster's data, colours, fonts and figures.

The idea: you follow one main stem down the page. At each stop the page sticks, a branch unfolds sideways from a
numbered node, its panel opens and tells that part of the story, then the branch folds back into the stem and the
stem carries you to the next node.

```
npm install
npm run dev        # http://localhost:3000 (dev mode compiles on demand, so it feels slower)
npm run build && npm start   # production build: loads in a fraction of a second
```

## Scrolling

One scroll gesture (wheel flick, swipe, arrow/space/page keys) brings in the next whole section: the stem travels
to the node, the branch unfolds, and the panel plays all of its beats until the section is fully open. `Home`/`End`
or the dot rail jump around. Each chapter has one resting point (`stops` in `lib/story.ts`); add more values there
if you ever want a chapter to pause part-way.

## How it works

- `lib/story.ts` – chapter list (side, colour, scroll length), phase timings, and every number shown (taken from the poster).
- `components/Story.tsx` – the engine. One tall spacer drives a fixed stage, and the step navigation tweens the page
  scroll between stops. Each chapter gets a local progress value `p` (0..1) that everything animates from:
  - `0–0.10` the stem travels to the node, `0.08–0.18` the stem slides aside, `0.18–0.30` the branch unfolds,
  - `0.30–0.86` the panel's beats play (count-ups, bars growing, parallax),
  - `0.86–0.94` the branch folds back, `0.92–1.0` the stem returns to centre.
- `components/Stem.tsx`, `Branch.tsx`, `Panel.tsx`, `Background.tsx` – the vine, the branches, the panels, the parallax backdrop.
- `components/chapters/*` – one file per poster section (Data, Model, Study area, three Results chapters, Next steps).
- `lib/barc.json` – per-year BARC correlations behind the animated bar chart.
- `public/assets/*` – figures exported from the poster.

To change a number on the poster, edit `lib/story.ts` (and swap the matching figure in `public/assets`).

## Matching the printed poster

Content follows the printed poster `../EO_yield_prediction.pptx` (title "… (For Soybeans)", introduction, 2024 county
numbers, evaluation strategy, conclusion, contact and QR). Numbers live in `lib/story.ts` (`STATS`) and `lib/barc.json`.

Phones come first. Data and Model are horizontal tracks (`components/Pager.tsx`, `HTrack`): scrolling or swiping
down glides them sideways one slide at a time (a left swipe works too). The three results sections are two pages
each (`VPager`), which sit side by side on wide screens. `TRACKS` and `PAGES` in `lib/story.ts` set where each
slide and page comes to rest.

`scripts/make_figures.py` re-renders the county 2024 chart in the web palette from the model outputs.
