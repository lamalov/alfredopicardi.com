# HANDOVER — alfredopicardi.com ("Fieldwork")

For the next agent (Codex or otherwise). Written 2026-07-03 after the launch sessions with Claude.

## What this is

A living, in-progress space (NOT a portfolio) for Alfredo Picardi. The homepage is a
breathing BSP grid of cells over a particle field; some cells are **doors** that expand
in place and load a piece of work in an iframe. Thesis: entering = something becoming
perceptible out of noise. Voice: first person, lowercase-quiet, no marketing tropes,
"machines that think back" (his phrase — never say "AI" in site copy).

- **Live:** https://lamalov.github.io/alfredopicardi.com/ — GitHub Pages, serves `main` / root. Push to `main` = deploy (~1 min).
- **Repo:** `lamalov/alfredopicardi.com` (public). SSH push works; `gh` CLI is installed and authenticated as `lamalov`.
- **Local:** `python3 -m http.server 4192 --bind 127.0.0.1` from repo root, open `http://127.0.0.1:4192/`.

## Structure

```
index.html          the whole grid engine — single file, no build step, no dependencies
content/works.js    WORKS registry: one entry per door {id, title, teaser, embed?}
works/              one self-contained HTML page per piece (echolot.html is the only real one)
assets/             fonts, echolot data JSONs, echolot-app/ (static Vite build of the real app)
prototypes/         design lineage (A–F variants). D-06 dark-lights became index.html. Reference only.
fieldwork-front-copy.md   LOCKED copy decisions — read before touching any words
```

**Add a piece:** drop a page into `works/` (asset paths like `../assets/...`), add one
registry entry with `embed: 'works/<file>.html'`. Entries without `embed` are placeholders.
Registry order = importance; first entries get the largest cells. `id` doubles as the URL
hash slug (`#echolot`).

## How the engine works (index.html, top to bottom)

- **Tiling** is a BSP tree; leaves are cells, internal nodes are splits with animated
  ratios (`tCur`→`tTgt`). Overlap is impossible by construction. `compute()` returns
  cell rects (% units) keyed by leaf id.
- **Doors** are assigned to the largest leaves by `assignDoors()` from `DOORS_CONTENT`
  (built from `WORKS`). Doors don't churn away; the rest of the board splits/merges every
  `P.churnMs` (`boardChurn`).
- **Hover** (`activate`/`squareAxis`/`fieldTarget`): forms a golden-ratio square at the
  pointer and imposes a φ-field on surrounding boundaries. On touch, the highlight
  sticks for 3.5 s after finger-lift (`scheduleStickyClear`) so slide-look → tap-enter works.
- **Particle field** (`bgLoop`): flow-field stipple, 76k grains on desktop.
  `swarmBudget()` scales by canvas area on coarse-pointer devices (~6.5k on a phone).
  `>>> DENSITY HOOK` comment marks where a real image/depth-map density would plug in — this
  is the big planned feature (see Open work).
- **Enter** (`openDoor`): clicked cell animates to full stage, others collapse into a left
  rail (thin 12px "ruler" slots + a `←` chip, `#railBack`); embed pages load in an iframe
  with a cache-busting `?open=<ts>` param (`freshEmbedUrl`). Black veil `.embedFade` fades in the page.
- **Back:** rail click, `←` chip, wordmark click (visible while open), Escape, browser back
  (hash routing), or wheel-up at the top of an embedded page. All go through `uiClose()`
  except browser-back → `popstate` → `closeDoor()`.
- **Routing:** `openDoor` pushes `#<slug>` (guarded against duplicates); deep links
  (`/#echolot`) auto-open after the first painted frame; `openBySlug` never pushes.
- **Attract mode:** after 8 s idle the grid highlights its own doors one by one
  (`attractTick`, cycles in door-number order; any input hands control back). Off under
  `prefers-reduced-motion`.
- **Identity header** `#identity`: locked copy typed char-by-char in Bitcount Grid Single
  on black strips (each `.ch` span carries the background, so the strip grows with the
  typing). Hidden while a door is open.
- **Reduced motion:** `REDUCED_MOTION` snaps reflow (`P.EASE=1`), stills the swarm after
  ~1.6 s (`bgT` check in `bgLoop`), disables churn + attract, makes open/close instant.

## The Echolot page (works/echolot.html)

Three.js (CDN importmap, needs network) water-cube line-art with a 1280vh scroll journey;
copy types on scroll; at ~90 % scroll the static echolot app (assets/echolot-app, a frozen
Vite build) is revealed in a nested iframe (`loading="eager"`, URL built with
`new URL("../assets/echolot-app/index.html", location.href)` + `map=` query for the JSON).
An **initial push** auto-scrolls to `PUSH_FRACTION = 0.13` of the page 3.2 s after load
(also wakes iOS-in-iframe scrolling); cancelled by any user input; skipped under reduced
motion. `overscroll-behavior-y: contain` guards the pull-to-refresh trap.

## Decisions already made — don't relitigate

- Click = ENTER. No pinning/freezing (removed dead ends, see prototypes/HANDOVER_grid-engine.md).
- Doors = work/ideas only. **No Contact door, no utility doors** — email lives in the
  identity header (locked in fieldwork-front-copy.md).
- Locked header copy: "Fieldwork — in progress, on purpose." / "film · installation ·
  writing · machines that think back" / "Berlin · hello@alfredopicardi.com".
  Keep-at-all-costs line for future About: "the tools kept changing, the looking didn't".
- Desktop particle look (76k) is tuned and approved — only scale down for coarse pointers.
- The site is honest about being unfinished; placeholder doors say
  "in progress — nothing behind this door yet."

## Open work (in rough priority)

1. **Latent-image density field — the flagship. FIRST SLICE SHIPPED 2026-07-05:** hovering
   Echolot condenses a portrait depth map (`assets/doors/echolot-depth.png`, registry key
   `depth`) out of the particles, full-stage contain-fit, with pointer parallax
   (`P.PARALLAX_PX`, pivot 0.55 in `bgLoop`; density mix + flow damping in `computeField`;
   loader `loadDepth` cuts background below 0.42 and renormalizes). Next: per-door maps for
   the other doors, possibly scoped to the cell region instead of full stage, and the
   "denoise completes on enter" moment. Alfredo is preparing door thumbnails: **1440×1440
   square JPG/PNG, sRGB, <400 KB, subject centered with generous margins**; for depth maps
   white = near on true black. Location: `assets/doors/<id>.jpg` / `<id>-depth.png`.
2. **Real content for the 5 placeholder doors** (field-notes, splat, now, about, loop) —
   needs Alfredo's material; About text can draw on fieldwork-front-copy.md Option A/B and
   `../website-text-handoff.md` (one level up, in CarrerAdvancement/).
3. Tune on real devices: attract timings (8s/3.4s/5.2s), sticky-touch 3.5 s, mobile
   particle budget factor (0.5 in `swarmBudget`), Echolot `PUSH_FRACTION`.
4. Nice-to-haves discussed: per-door swarm behavior (sonar pulses in the Echolot cell),
   time-of-day palette drift, localStorage memory of entered doors, opt-in sound,
   per-work og:image for sharing.

## Gotchas for agents

- **Background tabs pause requestAnimationFrame** — frames/divs don't exist until the tab
  is visible. When testing headlessly: override `document.hidden` (defineProperty), call
  `loop()` / `bgLoop()` in a for-loop to pump frames, or stub
  `window.requestAnimationFrame = cb => setTimeout(() => cb(performance.now()), 30)` before
  triggering `openDoor` (its animation needs RAF to complete).
- Top-level `const/let` in the inline script are reachable from console/eval
  (`doors`, `state`, `openDoor`, `uiClose`, `openBySlug`, `P`, …). Force attract with
  `lastActivity = -999999`.
- `animateFrames` filters ids without divs (a churned-but-unpainted cell once crashed
  openDoor — keep that guard).
- Don't lazy-load the nested echolot-app iframe and don't resolve its URL relative to the
  parent — both regressed before (see git history).
- prototypes/ pages still reference `../assets/...`; `works/` sits at the same depth, so
  pages move between them without path edits.
- Old scroll-portfolio modules (`src/`, `content/sections.js`) are dead code from the
  pre-grid site; harmless, ignorable.

## Git conventions

Commit messages: imperative subject, body explains the *why*, no bullet-list-of-files.
Deploy = push to `main`. Check Pages status: `gh api repos/lamalov/alfredopicardi.com/pages`.
