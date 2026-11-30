# Redemption Game

A minimal browser game built with PlayCanvas and Vite. The scene currently contains a lit ground plane, a rotating cube, and a HUD showing the graphics backend, frame rate, and engine version/revision.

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

Open the local URL printed by Vite. The default renderer requests WebGPU. To use WebGL 2 explicitly, add `?renderer=webgl2` to the URL, for example:

```text
http://localhost:5173/?renderer=webgl2
```

This is a manual renderer selection; the app does not automatically retry with WebGL 2 if WebGPU initialization fails.

## Checks

```sh
npm run typecheck
npm run build
```

The production build is written to `dist/`.
