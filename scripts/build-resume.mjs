/**
 * Compiles `public/Rushil_Verma_MLGPU.tex` to the PDF next to it, which the resume page offers for download.
 * Uses Tectonic through the `node-tectonic` dev dependency, so no TeX installation is needed. The first run
 * downloads the TeX files the resume uses and caches them.
 *
 *   node scripts/build-resume.mjs              fail if the PDF cannot be built (production builds)
 *   node scripts/build-resume.mjs --optional   only warn (the dev server still starts)
 */
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const TEX_FILE = 'Rushil_Verma_MLGPU.tex';
export const PDF_FILE = 'Rushil_Verma_MLGPU.pdf';

/** Generous, because a first run fetches hundreds of files one request at a time. */
const TIMEOUT_MS = 30 * 60 * 1000;

/*
 * Tectonic 0.16.9, which node-tectonic 1.1.0 ships, crashes in \XeTeXglyphname (fixed in Tectonic 0.17.0),
 * and fontawesome5 calls it for every glyph. The build therefore compiles a copy of the resume that loads
 * this stand-in instead: the same icon fonts, with each icon looked up by name. Remove it once the bundled
 * Tectonic is 0.17.0 or newer.
 */
const ICON_PACKAGE = 'resume-icons';

const ICON_PACKAGE_HEAD = String.raw`\ProvidesPackage{resume-icons}
\newcount\resume@glyph
\newcommand*{\resume@icon}[1]{%
  \leavevmode
  \begingroup
    \usefont{TU}{fontawesomefree}{solid}{n}%
    \resume@glyph=\XeTeXglyphindex"#1" \relax
    \ifnum\resume@glyph=0
      \usefont{TU}{fontawesomebrands}{regular}{n}%
      \resume@glyph=\XeTeXglyphindex"#1" \relax
    \fi
    \ifnum\resume@glyph=0
      \errmessage{Font Awesome has no free icon named #1}%
    \else
      \XeTeXglyph\resume@glyph\relax
    \fi
  \endgroup
}`;

/** Defines each `\fa...` command the source uses, named as fontawesome5 names them: `\faMapMarker*` is `map-marker-alt`. */
export function iconPackage(tex) {
  const names = [...new Set(Array.from(tex.matchAll(/\\fa([A-Z][A-Za-z]*)/g), (match) => match[1]))].sort();
  const commands = names.map((name) => {
    const glyph = name.replace(/(?!^)[A-Z]/g, '-$&').toLowerCase();
    return `\\newcommand*{\\fa${name}}{\\@ifstar{\\resume@icon{${glyph}-alt}}{\\resume@icon{${glyph}}}}`;
  });
  return [ICON_PACKAGE_HEAD, ...commands, ''].join('\n');
}

/** Points the `\usepackage{fontawesome5}` line at the stand-in. Line numbers in error messages stay the same. */
export function useIconPackage(tex) {
  return tex.replace(/^([^%\n]*)\\usepackage\{fontawesome5\}/m, `$1\\usepackage{${ICON_PACKAGE}}`);
}

/**
 * Builds the PDF in a temporary directory and copies it into `publicDir` only if it is good, so a failed
 * compile never replaces a working PDF and the source is never modified. `compile` is `node-tectonic`'s
 * `compile`.
 */
export async function buildResume({ publicDir, compile, onOutput }) {
  const workDir = mkdtempSync(join(tmpdir(), 'resume-pdf-'));
  try {
    const source = readFileSync(join(publicDir, TEX_FILE), 'utf8');
    const texFile = join(workDir, TEX_FILE);
    writeFileSync(texFile, useIconPackage(source));
    writeFileSync(join(workDir, `${ICON_PACKAGE}.sty`), iconPackage(source));
    const result = await compile({
      texFile,
      outputDir: workDir,
      timeout: TIMEOUT_MS,
      // Tectonic reports each download on stdout and problems on stderr. Show both, or a first run looks hung.
      onStdout: onOutput,
      onStderr: onOutput
    });
    if (!result.success || !result.pdfPath) {
      throw new Error(result.failure?.message ?? `Tectonic exited with code ${result.exitCode}`);
    }
    if (readFileSync(result.pdfPath).subarray(0, 5).toString('latin1') !== '%PDF-') {
      throw new Error('Tectonic produced a file that is not a PDF');
    }
    const target = join(publicDir, PDF_FILE);
    copyFileSync(result.pdfPath, target);
    return target;
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }
}

async function main(optional) {
  console.log(`Building public/${PDF_FILE} from ${TEX_FILE}...`);
  console.log('The first run downloads several hundred TeX files and takes several minutes. Later runs use the cache.');
  try {
    const { default: tectonic } = await import('node-tectonic');
    const target = await buildResume({
      publicDir: fileURLToPath(new URL('../public/', import.meta.url)),
      compile: tectonic.compile,
      onOutput: (chunk) => process.stderr.write(chunk)
    });
    console.log(`Wrote ${target}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (optional) {
      console.warn(`Warning: the resume PDF was not built: ${message}`);
    } else {
      console.error(`The resume PDF could not be built: ${message}`);
      process.exitCode = 1;
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main(process.argv.includes('--optional'));
}
