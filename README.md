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

## Resume

The resume page is drawn from [public/Rushil_Verma_MLGPU.tex](./public/Rushil_Verma_MLGPU.tex), the same LaTeX file you would compile on Overleaf. Edit that file and reload the page. It is laid out as a letter-size sheet in Latin Modern, the font of the PDF, with live email, LinkedIn and GitHub links.

The round button at the top right downloads the PDF, which is compiled from the same file:

```sh
npm run resume:pdf
```

The PDF is committed to Git together with `Rushil_Verma_MLGPU.pdf.sha256`, which records the source it was built from. After editing the resume, run `npm run resume:pdf` and commit all three files. `npm run dev` and `npm run build` compile only when the PDF no longer matches the `.tex`. The Cloudflare build machine cannot run the compiler, so a push with an outdated PDF fails to deploy instead of publishing the old resume.

The compiler is [Tectonic](https://tectonic-typesetting.github.io/) from npm, so no TeX installation is needed. The first run downloads several hundred TeX files one at a time and takes several minutes; later runs use the cache. If the PDF cannot be built, the dev server still starts, while a production build fails. The bundled Tectonic crashes on the `fontawesome5` icon package, so the build compiles a temporary copy of your file that loads the same icons another way; your file is not changed.

The page reads a subset of LaTeX that covers this template. If you add a command it does not know, `npm test` fails and names the command and line.

## Checks

```sh
npm run typecheck
npm test
npm run build
```

The production build is written to `dist/`.

## Contributing and agents

See [AGENTS.md](./AGENTS.md) for the code map, conventions, verification checklist and Git rules.
