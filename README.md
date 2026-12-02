# Bugs & Brews

A browser portfolio and third-person office-game foundation built with PlayCanvas and Vite. Read Rushil Verma's resume, then press Space to pull back from the reception desk into a furnished startup office: two communal workstation tables, a coffee bar, lounge, meeting and conference rooms, focus pods and a hardware lab. Walk around with the movement controls; walls and furniture block you. Standing near a tagged prop shows what it will do once interactions exist.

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

The HUD shows the active renderer. If renderer initialization fails, the start screen shows an error message in place of the "Press Space" prompt, and the original error is logged to the browser console.

## Controls

- **Space** to leave the resume
- **WASD** or **arrow keys** to move relative to the camera
- **Shift** to sprint
- **Primary-button drag** on the canvas to orbit the camera
- **Mouse wheel** over the canvas to zoom
- **View resume** to return to the portfolio from gameplay

You play as the black office chair from the workstations by default. To be something else, add `?avatar=mug`, `?avatar=notebook`, `?avatar=chair` or `?avatar=monitor` to the URL. An unknown value gives the chair, and nothing is random, so a reload always gives the same character. The HUD shows which one you are.

The resume includes direct GitHub, LinkedIn and contact links, and a round download button at the top right saves it as a PDF.

## Checks

```sh
npm run typecheck
npm test
npm run build
```

The production build is written to `dist/`.

## Contributing and agents

See [AGENTS.md](./AGENTS.md) for the code map, conventions, verification checklist and Git rules.
