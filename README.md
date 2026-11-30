# Redemption Game

A small third-person movement demo built with PlayCanvas and Vite. Move a capsule player around a gridded arena, orbit the follow camera, and sprint while keeping an eye on the renderer and engine status HUD.

## Requirements

- Node.js 22.12 or newer
- A browser with WebGPU support for the default renderer, or WebGL 2 for the fallback mode

The PlayCanvas package is vendored in `vendor/`; installing dependencies does not fetch it from the registry.

## Run locally

From this directory:

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. The default renderer tries WebGPU first and automatically falls back to WebGL 2 if WebGPU is unavailable or initialization fails. To force WebGL 2, add `?renderer=webgl2` to the URL, for example:

```text
http://localhost:5173/?renderer=webgl2
```

The HUD shows the active renderer. If renderer initialization fails, an error is shown there and the original error is logged to the browser console.

## Controls

- **WASD** or **arrow keys** to move relative to the camera
- **Shift** to sprint
- **Primary-button drag** on the canvas to orbit the camera
- **Mouse wheel** over the canvas to zoom

The player stays inside the arena. Pitch and camera distance are clamped to keep the view usable.

## Checks

```sh
npm run typecheck
npm test
npm run build
```

The production build is written to `dist/`.
