# Handover — alfredopicardi.com front-door grid engine

For whoever continues this (Claude Code). Read this, then open the one chosen prototype and build from it. Keep it simple — earlier detours into "pin/freeze a snapshot" were dead ends and have been removed. **Click means ENTER.**

## What this is
The navigation / front door for **alfredopicardi.com**, which is a *living, in-progress space* (not a portfolio). The front is a living, breathing grid of cells over a colorful moving background. Rolling over a cell forms a highlighted square that organizes the surrounding cells in a golden-ratio rhythm; **clicking that square ENTERS a sub-page** (the world behind that frame). Background = placeholder for blurred, latent-space-like instances of Alfredo's own pictures.

Concept docs (one level up, in `CarrerAdvancement/`): `site-direction-synthesis_2026-06-29.md`, `alfredopicardi-site-brief.md`, `website-text-handoff.md`.

## THE prototype to build from
`prototypes/grid-engine-prototype_versionD-04_reactive.html` — single self-contained HTML. This is the locked look + behavior. Everything else in `prototypes/` is lineage/experiments (A–F, D-02/03); ignore unless curious. (E-01 and the frame/cursor variants E/F were rejected.)

Run: just open the file in a browser. A tuning panel (top-right) exposes all parameters live; the locked defaults are below.

## Locked parameters (object `P` in the file)
```
SQ_FRAC 0.120  HOTZONE 0.950  RADIUS 90  JIT 0.040
PHI_NEAR 0.200 PHI_FAR 0.800  EASE 0.125 MAXCELLS 10
MIN_PX 68  churnMs 3600  driftMag 0.140
```

## How the engine works (so you don't rebuild it)
- **Tiling = a BSP tree.** Each internal node is a split (`axis` 'v'/'h', ratio `tCur`→`tTgt`). Cells (leaves) are the gaps between shared lines, so they can NEVER overlap — overlap is impossible by construction. `rects()` derives all cell rectangles; `compute()` returns them keyed by leaf id.
- **Golden hover-square.** On rollover, `activate()` calls `ensureBounds()` (inserts zero-size "filler" splits so the cell is bounded on all 4 sides), then `squareAxis()` drives its 4 edges to a square centered at the cursor. `fieldTarget()` imposes a golden-ratio field on every *other* boundary that radiates out from the square and fades with distance (`RADIUS`) — small cells near it, larger away, with a touch of `JIT` asymmetry.
- **Living background.** `boardChurn()` (every `churnMs`) splits/merges cells board-wide and drifts proportions (`driftMag`) so it never repeats; merges enforce a `MIN_PX` minimum cell size (no slivers). Drift pauses while a cell is hovered (calm-on-engage).
- **Swarm canvas** (`#bg`): 44 soft color particles drifting toward 4 wandering attractors, CSS-blurred into a luminous mass. Palette `PAL`. This is the stand-in for real (blurred) pictures.
- **Interaction = Pointer Events** (works for mouse AND touch): `pointermove` highlights; `pointerdown`/`pointerup` with <14px movement = click/tap = `enter()`. So mobile slide-to-highlight + tap-to-enter already works.

## The NAVIGATION HOOK
In the file, `function enter()` currently just flags `↵ enter cell <id>`. **This is where you build the real thing.** Search for `>>> NAVIGATION HOOK`.

## What to build next (in order)
1. **Expand transition (the main job).** On `enter()`, the clicked square grows to fill the stage; the *other* cells collapse into a **vertical stripe on the left that IS the home/back button**; clicking the rail reverses the animation back to the grid. Spatial continuity = the visitor always knows where they came from.
2. **Name + teaser per cell.** A blank square is too abstract. Each door shows a **title** and a **teaser** (the swarm slice now; a denoised still later). Decide doors vs placeholders: ~5–8 of ~10 cells are real doors (title + content); the rest are inert placeholders (no label, don't open) — honest about being in-progress.
3. **Denoise on expand.** As the square grows into the sub-page, the blurred swarm region **denoises** into the actual content/image of that world (fake it: pre-rendered blur→sharp or a shader; no real ML). This is the thesis made literal — entering = something becoming perceptible.
4. **Sub-pages.** Each door opens a "world": a one-pager, a Gaussian splat, the Echolot app, an essay, a gif — heterogeneous content on the coherent grid infrastructure.
5. **Stability for nav.** Doors must NOT churn away while idle (a target that moves is infuriating). Either anchor the door cells (persistent, exclude from churn/merge) or stop structural churn entirely for door cells; keep life in the swarm + gentle drift + the hover field.
6. **Mobile pass + real content slots.**

## Decisions already made (don't relitigate)
- No pinning, no freezing snapshots — removed, they had no purpose. Click = ENTER.
- The wild split/merge churn is great for *atmosphere* but fights *navigation*; doors need to be stable. Reconcile per #5.
- Keep it simple and legible. Hover = "alive, you're here", click = enter, expand = arrival.

## Where things live
- Chosen prototype: `alfredopicardi.com/prototypes/grid-engine-prototype_versionD-04_reactive.html`
- Site repo root: `alfredopicardi.com/` (has `index.html`, `src/`, `content/`, `assets/`)
- Concept/strategy docs: `CarrerAdvancement/` (`site-direction-synthesis_2026-06-29.md` is the master)
