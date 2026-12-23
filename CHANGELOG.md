# vmaps Changelog

A detailed record of all 8 commits in `vmaps` (up to the last 10 commits), summarizing what is working, what changed, and why—styled after the [Neon changelog](https://neon.com/docs/changelog).

---

### Nov 4–5, 2026 – Unity export for `learn-unity`, walkable staircases, and 8× smaller texture memory

**Separate texture export reduces Campus memory from 279 MB to 35 MB**

Unity only compresses textures cleanly when they are stored as separate files rather than embedded inside a `.glb`. Exporting Unity textures as separate files (`96ad98d`) drops Campus texture memory usage from **279 MB to 35 MB**, allowing the world to fit comfortably on mobile devices.

**Walkable staircases and initial Unity export**

Added the Unity export for `learn-unity` (`857b9c8`) and updated geometry/navigation so three staircases are now walkable (`c1c657e`).

#### Fixes & improvements
- **Unity (`96ad98d`):** Exported Unity textures as separate files instead of embedding them in `.glb`, cutting runtime texture memory from 279 MB to 35 MB.
- **Unity (`857b9c8`):** Added the initial Unity export targeting `learn-unity`.
- **Geometry (`c1c657e`):** Made three campus staircases walkable.

---

### Oct 7, 2026 – Data-driven Level 1 campus model and C/M block canteens

**Level 1 of the main campus modeled from ~60 photos and satellite imagery**

Replaced the single-atrium scene with a modular, data-driven model of Level 1 of the main building (`742e5b4`). Built from roughly 60 photos and a satellite view, it covers blocks A–G with feature volumes and signage, the exam department, the stair tower and blue recess, the C block canteen, Nescafe, the glass box on its platform, Main Gate and Gate 2, and four openings down to ground-floor labs. Each block or court lives in its own file under `src/lib/campus/blocks/` for easy numeric tweaking. Also added seven viewpoints, a layout-derived floor plan, and dev helpers that preserve camera position across rebuilds while warning about row gaps or buried viewpoints.

**C block and M block canteens added with multi-floor walking**

Added the interior of Cafeteria C-101 (`6df559d`)—billing counter, dining area, padded-wall booths, orange end wall, and Ribbons & Balloons through the brick funnel at the west end—and the M block canteen 7 steps down from the east end of the main hall (glass road-facing wall, servery bay, menu wall, kitchen, and side area leading to the Innovation Lounge door). Visitors can now walk across multiple floor heights using stairs as ramps, with reusable interior pieces for walls, tables with chairs, booths, serving counters, pendant lamps, and fans.

#### Fixes & improvements
- **Campus (`6df559d`):** Added C-101 and M block canteens, a new canteen viewpoint, multi-floor walking, and stair-as-ramp traversal.
- **Campus (`742e5b4`):** Replaced the single atrium with the data-driven Level 1 main campus model, 7 viewpoints, floor plan, and dev diagnostics.

---

### Oct 2, 2026 – Initial import, npm migration, and VOSS Labs scaffolding

#### Fixes & improvements
- **Scaffolding (`2d4c9f5`):** Added `AGENTS.md` (with `CLAUDE.md` symlinked to it), `CONTRIBUTING.md`, MIT license, changelog, issue/PR templates, and a CI workflow running typecheck, lint, format check, and build on Node 24. Rewrote the README for `npm` scripts.
- **Tooling (`d6f9fbc`):** Migrated from `pnpm` to `npm` (`package-lock.json`), added Prettier (matching the `verp` config) and ESLint (`typescript-eslint`, `react-hooks`, `react-refresh`), formatted the source, removed two unused imports, converted two `let`s to `const`s, and added `npm run check`.
- **Import (`57c832b`):** Imported the initial VIT campus explorer export.
