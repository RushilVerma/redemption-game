# Agent Instructions

## Project identity

Redemption is a single-player browser-based 3D game, currently presented as "Bugs & Brews": a resume-first portfolio that opens into a third-person scene. This repository is the game client. The separate PlayCanvas engine fork (https://github.com/RushilVerma/engine, normally checked out as the sibling folder `../engine/`) is consumed as a vendored package (`vendor/*.tgz`) and is read-only for ordinary game tasks. Live site: https://redemption-game.pages.dev/.

The code and Git history are the source of truth. [README.md](./README.md) has run commands and controls. This file is the only agent document in the repo and links only to the README. The repo keeps no journal, roadmap or issue list: report verification results and still-pending user checks in your handoff message, and keep any longer history outside the repo.

## Code map

| Path | Role |
|---|---|
| `index.html` | Canvas, resume overlay, HUD, "View resume" button, start-screen error line. `src/main.ts` throws at startup if an element id it looks up is missing, so keep the ids in sync |
| `src/main.ts` | Bootstrap and per-frame update loop; owns player position and yaw |
| `src/app/game-state.ts` | Pure `resume` → `transition` → `gameplay` state machine |
| `src/movement.ts`, `src/camera.ts`, `src/collision.ts` | Pure math, no DOM or engine imports; covered by `tests/`. `collision.ts` is circle-vs-box sliding; movement sub-steps so sprinting cannot tunnel through thin walls |
| `src/input.ts` | `InputController`: keys, pointer drag, wheel, blur/hidden-tab clearing |
| `src/scene.ts` | Player root (at floor level), the avatar, the camera, and the call to `buildOffice` |
| `src/avatars.ts`, `src/office/avatar.ts` | The player is an office item: mug, notebook, office chair (the default; the black workstation chair) or monitor, chosen with `?avatar=<id>`; never random. `avatars.ts` is pure data and the lookup with its default (unit-tested); `avatar.ts` builds the model from the office prop builders, unbatched. The mug, notebook and monitor are scaled up to fill the 1 m collision circle; the office chair is at its real size (scale 1) so it matches the scene's chairs, which leaves it slightly inside the circle. To add an avatar, add an entry to `AVATARS` and a `case` in `buildAvatar`; keep the collision radius at 0.5 m or the layout's walkability guarantees no longer hold |
| `src/office/layout.ts` | **Single source of truth** for the office: metres, +x east, +z south, from `Bugs & Brews Minimal Office Layout.png`. Footprint, zones, walls, doors, furniture colliders, seats, spawn, resume pose. Pure and unit-tested |
| `src/office/office.ts` | Builds the hierarchy `Office > Environment, Reception, WorkstationArea, HardwareLab, Pantry, Lounge, MeetingRoom_01/02, ConferenceRoom, FocusPods, Restrooms, Decorations, InteractiveObjects` plus lights, details and ceiling |
| `src/office/{kit,palette,textures,environment}.ts` | Part helpers, the shared material palette, textures drawn on a canvas at start-up (no image files), and the shell (floor, walls, windows, ceiling, sun) |
| `src/office/props/*`, `src/office/zones/*` | Reusable composite props built from primitives, and the per-zone builders that place them |
| `src/office/models.ts` | Props loaded from `.glb` files in `public/models/` (so far the reception nameplate), made with [Sculta](https://github.com/wrong-nebula/sculta). They load after the office is built, are not batched or collidable, and a failed load only logs a warning |
| `src/office/interactables.ts` | Tagging registry and proximity query for future interactions. No interaction behaviour exists yet; the HUD only names the nearest tagged prop |
| `public/Rushil_Verma_MLGPU.tex` | **Single source of truth for the resume.** The page fetches and draws it, and the downloadable PDF is compiled from it. Edit resume content here and nowhere else |
| `src/resume/latex.ts` | Parser for the LaTeX subset this template uses (preamble spacing, custom environments, header, sections, lists, links, icons, footer). Pure, no DOM. It is not a TeX engine: an unsupported construct is listed in `warnings`. Content is asserted against the frozen `tests/fixtures/resume-sample.tex` (made-up contact details); the real file is only checked for warnings, safe links and filled sections, so editing the resume does not break tests |
| `src/resume/{render,source,icons}.ts`, `src/resume/resume.css` | Draws the parsed resume as a letter-size sheet in Latin Modern, using the font files in `src/resume/fonts/` (GUST Font License) that the PDF is also set in. Lengths are multiples of `--tex-pt`, so the sheet scales to the window; below 40rem wide the text reflows. The spacing constants in `resume.css` were measured against the compiled PDF. `source.ts` names the `.tex` and PDF files; `icons.ts` holds FontAwesome 5 Free paths (CC BY 4.0) |
| `src/ui/resume-view.ts` | Loads and shows the resume, offers the PDF, toggles the overlay |
| `src/style.css` | Resume backdrop, download button, HUD and start-screen styling |
| `scripts/build-resume.mjs` | Compiles the `.tex` to `public/Rushil_Verma_MLGPU.pdf` with Tectonic (`node-tectonic`). `npm run resume:pdf` always compiles; before `npm run build` (a failure stops the build) and `npm run dev` (a failure only warns) it compiles only if the PDF's stamp no longer matches the `.tex`. The PDF and `public/Rushil_Verma_MLGPU.pdf.sha256` are committed, because Cloudflare's build image cannot run the bundled Linux Tectonic (it needs glibc 2.39): whoever changes the `.tex` or the icon stand-in must rebuild and hand both files over with it. The first compile downloads TeX files, so it needs network access. It compiles a temporary copy that loads a generated `resume-icons.sty` instead of `fontawesome5`, because the bundled Tectonic 0.16.9 crashes in `\XeTeXglyphname`; remove that once Tectonic 0.17.0 or newer is bundled. Only `\usepackage{fontawesome5}` without options and `\fa...` icon commands are covered |
| `public/` | Served at the site root. The round icon-only button at the top right of the resume overlay (`#download-resume`) appears only when the server really returns the PDF |
| `vendor/` | The vendored engine tarball. Do not edit it |
| `tests/` | `node:test` suites for movement, camera, collision, game state, office layout, interactables, avatars, the resume parser and the PDF build script |

Office rules:

- Change `src/office/layout.ts` first; the visuals read it. After any layout change run `npm test`: it checks that there are exactly two communal tables and 24 seats, that furniture does not overlap walls or each other, and that every zone is reachable from the entrance at the real player radius (1.0 m wide, so doors are 1.2 m).
- Do not add a third communal table. Chairs deliberately do not block the player.
- Build props from `kit.ts` helpers with materials from the palette. Parts are batched into one draw call per material, so do not create per-part materials. Use `batch: false` only for parts that will animate (doors, the espresso machine, fridge doors, console, printer), put them under `InteractiveObjects`, and tag them with `markInteractive`.
- Ceiling dressing lives in `CeilingDetails` and is switched off while the camera is above the ceiling, because it would block the view. Real lights live in `OfficeLights` and stay on.
- Perimeter walls are single-sided and invisible from outside on purpose, so the camera can sit outside the building. There is no camera collision, so the camera can still end up inside solid blocks.
- In `npm run dev` only, `window.__bnb` exposes `view()`, `info()` and `mode()` for scripted screenshots and draw-call checks. Vite removes it from production builds.

Conventions: relative imports use `.ts` extensions. Yaw 0 looks toward -Z. Damping is `1 - exp(-rate * dt)` so motion is frame-rate independent. Movement is kinematic: the player is a circle of radius 0.5 blocked by axis-aligned boxes; there is no physics engine. Touch drag already orbits the camera because input uses pointer events, but there is no touch movement, sprint or way to leave the resume (Space only). Renderer selection asks for WebGPU, and the engine adds WebGL2 as a fallback; `?renderer=webgl2` forces WebGL2.

## Engineering principles

- Treat checked-out code and Git history as authoritative; verify claims before relying on them.
- Keep game-specific changes in this repository. Do not modify the engine fork unless the user explicitly authorizes engine work.
- Follow existing TypeScript, PlayCanvas and Vite patterns. Check engine APIs against the vendored version.
- Prefer small, testable changes and pure functions for game math.
- Do not add dependencies, physics systems, assets, deployment workflows or gameplay features outside the requested scope.
- Distinguish implemented, automated-tested, browser-verified, deployed, planned and proposed work. Never claim one status based on another.
- Surface failures and blockers clearly; do not silently work around them.

## Coding and testing

- Node 22.12 or newer is required (Vite 8); `.nvmrc` selects 26.13.1. `npm test` passes `--experimental-strip-types` so Node's built-in type stripping works on Node 22.x. It was checked on 22.11.0 and 26.13.1, and the flag is redundant on newer Node.
- In the author's Windows workspace the default `PATH` Node is 22.11.0, which Vite 8 rejects. Put the portable Node 26.13.1 at `../tools/node-v26.13.1-win-x64` first on `PATH` instead of changing the global install.
- Keep TypeScript strict and use explicit type-only imports where appropriate.
- Keep Node-run math tests in `tests/`, outside the `src` TypeScript include. **Tests are not type-checked**: `tsconfig.json` includes only `src`, and Node strips types without checking them. Checking `tests/` would need an `@types/node` dev dependency, which the repo does not have. After changing an exported signature in `src/`, search `tests/` for its call sites by hand.
- Run relevant tests, `npm run typecheck`, and `npm run build` for source changes. The build's >500 kB chunk warning is expected. `npm run build` first compiles the resume PDF; `node node_modules/vite/bin/vite.js build` bundles without that step.
- After editing the resume, run `npm test` (it fails on LaTeX the page cannot draw) and compare the page with the compiled PDF. With the same fonts most lines break in the same place, but CSS cannot shrink spaces the way TeX does, so an occasional word wraps earlier on the page.
- For renderer or input changes, verify the default URL and `?renderer=webgl2` in a browser where possible. HTTP 200 alone does not verify rendering or controls.
- Browser checklist: WASD and arrow movement, sprint, facing, camera-relative direction, orbit direction (dragging right turns the view right), pitch and zoom limits, walls and furniture blocking you, walking through every door gap, the HUD naming a nearby prop, no page scroll over the canvas, input clearing on blur or hidden tab, resize, resume links, the resume sheet at desktop and phone widths, the PDF download button, Space reveal (including with a resume link focused), "View resume" return, the start screen showing an error instead of the Space prompt if renderer startup fails, and console errors. Record the browser and the user's results separately, and keep user-only checks pending until the user reports them.

## Git and permissions

- The user handles all Git staging, commits, pushes and branch changes.
- Do not add, commit, push, amend, reset, restore, stash, switch or checkout.
- Preserve existing staged, unstaged and untracked changes.
- Keep the engine repository read-only.
- Deployment is on Cloudflare Pages, configured outside this repo. Do not add a competing deployment workflow.

## Maintenance

Update [README.md](./README.md) for user-facing changes, and update this file when the rules or the code map change. Do not add a `docs/` folder or journal file, and do not link to files that are not tracked, including the sibling engine repo. Check relative links after editing.
