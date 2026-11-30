# Bugs & Brews

A browser portfolio and third-person office-game foundation built with PlayCanvas and Vite. Read Rushil Verma's resume, then press Space to reveal the first desk scene and explore with the existing movement controls.

[Play online](https://redemption-game.pages.dev/)

## Requirements

- Node.js 22.12 or newer
- A browser with WebGPU support for the default renderer, or WebGL 2 for the fallback mode

The PlayCanvas package is vendored in `vendor/`; installing dependencies does not fetch it from the registry.

## Run locally

From this directory:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The default renderer tries WebGPU first and automatically falls back to WebGL 2 if WebGPU is unavailable or initialization fails. To force WebGL 2, add `?renderer=webgl2` to the URL, for example:

```text
http://localhost:5173/?renderer=webgl2
```

The HUD shows the active renderer. If renderer initialization fails, an error is shown there and the original error is logged to the browser console.

## Controls

- **Space** to leave the resume
- **WASD** or **arrow keys** to move relative to the camera
- **Shift** to sprint
- **Primary-button drag** on the canvas to orbit the camera
- **Mouse wheel** over the canvas to zoom
- **View resume** to return to the portfolio from gameplay

The resume includes direct GitHub, LinkedIn and contact links.

## Checks

```sh
npm run typecheck
npm test
npm run build
```

The production build is written to `dist/`.

## Project documentation

- [Agent instructions](./AGENTS.md)
- [Project memory](./MEMORY.md)
- [Project context](./docs/PROJECT_CONTEXT.md)
- [Architecture](./docs/ARCHITECTURE.md)
- [Roadmap](./docs/ROADMAP.md)
- [Decisions](./docs/DECISIONS.md)
- [Development guide](./docs/DEVELOPMENT.md)
- [Known issues and verification queue](./docs/ISSUES.md)
