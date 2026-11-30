# Agent Instructions

## Project identity

Redemption is a single-player browser-based 3D game. This repository is the game
client; the separate [PlayCanvas engine fork](../engine/) is consumed as a vendored
package and is read-only for ordinary game tasks. The live site is
https://redemption-game.pages.dev/.

## Required reading order

Before implementation:

1. Read this file.
2. Read [MEMORY.md](./MEMORY.md) for recent project history.
3. Read [Project Context](./docs/PROJECT_CONTEXT.md).
4. Read [Architecture](./docs/ARCHITECTURE.md).
5. Read [Roadmap](./docs/ROADMAP.md).
6. Read [Issues](./docs/ISSUES.md).
7. Read [Decisions](./docs/DECISIONS.md) when a proposed change affects architecture.
8. Inspect only the relevant source and tests.

Use [Development](./docs/DEVELOPMENT.md) for verified commands and browser checks.

## Engineering principles

- Treat checked-out code and Git history as authoritative; verify claims in docs.
- Keep game-specific changes in this repository. Do not modify the engine fork
  unless the user explicitly authorizes engine work.
- Follow existing TypeScript, PlayCanvas and Vite patterns. Check engine APIs
  against the vendored version.
- Prefer small, testable changes and pure functions for game math.
- Do not add dependencies, physics systems, assets, deployment workflows or
  gameplay features outside the requested scope.
- Distinguish implemented, automated-tested, browser-verified, deployed, planned
  and proposed work. Never claim one status based on another.
- Surface failures and blockers clearly; do not silently work around them.

## Coding and testing

- Keep TypeScript strict and use explicit type-only imports where appropriate.
- Keep Node-run math tests in `tests/`, outside the `src` TypeScript include.
- Run relevant tests, `npm run typecheck`, and `npm run build` for source changes.
- For renderer or input changes, verify the default URL and
  `?renderer=webgl2` in a browser where possible. HTTP 200 alone does not verify
  rendering or controls.
- Record user-only manual checks as pending until the user reports results.

## Git and permissions

- The user handles all Git staging, commits, pushes and branch changes.
- Do not add, commit, push, amend, reset, restore, stash, switch or checkout.
- Preserve existing staged, unstaged and untracked changes.
- Keep the engine repository read-only.

## Documentation maintenance

After meaningful work, update [MEMORY.md](./MEMORY.md), the relevant
[roadmap](./docs/ROADMAP.md) and [issues](./docs/ISSUES.md). Update architecture
or decisions when those facts change. Keep [README.md](./README.md) user-facing;
put detailed project and agent context in the linked docs.

Maintain relative Markdown links and check them when editing documentation.
