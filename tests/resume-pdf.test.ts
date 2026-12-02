import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { PDF_FILE, TEX_FILE, buildResume, iconPackage, isPdfCurrent, useIconPackage } from '../scripts/build-resume.mjs';
import { RESUME_PDF_FILE, RESUME_TEX_FILE } from '../src/resume/source.ts';

const SOURCE = [
  String.raw`\usepackage{fontawesome5} % for using icons`,
  String.raw`\faMapMarker* \faLinkedinIn \faExternalLink*`
].join('\r\n');

interface CompileConfig {
  texFile: string;
  outputDir: string;
}

/** Stands in for Tectonic: writes `content` as the output PDF and reports success. */
function fakeCompiler(content: string, seen: CompileConfig[] = []) {
  return async (config: CompileConfig) => {
    seen.push(config);
    const pdfPath = join(config.outputDir, PDF_FILE);
    writeFileSync(pdfPath, content);
    return { success: true, exitCode: 0, pdfPath, failure: null };
  };
}

async function withPublicDir(run: (publicDir: string) => Promise<void>): Promise<void> {
  const publicDir = mkdtempSync(join(tmpdir(), 'resume-test-'));
  try {
    writeFileSync(join(publicDir, TEX_FILE), SOURCE);
    await run(publicDir);
  } finally {
    rmSync(publicDir, { recursive: true, force: true });
  }
}

test('the build script and the page agree on the file names', () => {
  assert.equal(TEX_FILE, RESUME_TEX_FILE);
  assert.equal(PDF_FILE, RESUME_PDF_FILE);
  assert.ok(existsSync(new URL(`../public/${TEX_FILE}`, import.meta.url)), 'the resume source should be in public/');
});

test('every font the resume page loads is an OpenType file in the repository', () => {
  const styles = new URL('../src/resume/resume.css', import.meta.url);
  const fonts = Array.from(readFileSync(styles, 'utf8').matchAll(/url\('([^']+)'\)/g), (match) => match[1]!);
  assert.ok(fonts.length > 0);
  for (const font of fonts) {
    assert.equal(readFileSync(new URL(font, styles)).subarray(0, 4).toString('latin1'), 'OTTO', font);
  }
});

test('a good compile is copied next to the source and the work directory is removed', async () => {
  await withPublicDir(async (publicDir) => {
    const seen: CompileConfig[] = [];
    const target = await buildResume({ publicDir, compile: fakeCompiler('%PDF-1.5 new', seen) });
    assert.equal(target, join(publicDir, PDF_FILE));
    assert.equal(readFileSync(target, 'utf8'), '%PDF-1.5 new');
    assert.notEqual(seen[0]!.texFile, join(publicDir, TEX_FILE));
    assert.notEqual(seen[0]!.outputDir, publicDir);
    assert.equal(existsSync(seen[0]!.outputDir), false);
  });
});

test('a built PDF counts as current until the .tex changes, whatever its line endings', async () => {
  await withPublicDir(async (publicDir) => {
    assert.equal(isPdfCurrent(publicDir), false);
    await buildResume({ publicDir, compile: fakeCompiler('%PDF-1.5') });
    assert.equal(isPdfCurrent(publicDir), true);
    writeFileSync(join(publicDir, TEX_FILE), SOURCE.replaceAll('\r\n', '\n'));
    assert.equal(isPdfCurrent(publicDir), true);
    writeFileSync(join(publicDir, TEX_FILE), `${SOURCE}\r\nOne more line`);
    assert.equal(isPdfCurrent(publicDir), false);
  });
});

test('a PDF without a record of its source is not current', async () => {
  await withPublicDir(async (publicDir) => {
    writeFileSync(join(publicDir, PDF_FILE), '%PDF-1.5');
    assert.equal(isPdfCurrent(publicDir), false);
  });
});

test('Tectonic compiles a copy that loads the icon stand-in, and the source stays as written', async () => {
  await withPublicDir(async (publicDir) => {
    const compiled: string[] = [];
    const reading = async (config: CompileConfig) => {
      compiled.push(readFileSync(config.texFile, 'utf8'), readFileSync(join(config.outputDir, 'resume-icons.sty'), 'utf8'));
      return fakeCompiler('%PDF-1.5')(config);
    };
    await buildResume({ publicDir, compile: reading });
    assert.equal(compiled[0], SOURCE.replace('{fontawesome5}', '{resume-icons}'));
    assert.equal(compiled[1], iconPackage(SOURCE));
    assert.equal(readFileSync(join(publicDir, TEX_FILE), 'utf8'), SOURCE);
  });
});

test('the icon stand-in names glyphs the way fontawesome5 does', () => {
  const sty = iconPackage(SOURCE);
  assert.ok(sty.includes(String.raw`\newcommand*{\faMapMarker}{\@ifstar{\resume@icon{map-marker-alt}}{\resume@icon{map-marker}}}`));
  assert.ok(sty.includes(String.raw`\resume@icon{linkedin-in}`));
  assert.ok(sty.includes(String.raw`\resume@icon{external-link-alt}`));
});

test('every icon in the resume is defined by the stand-in, which replaces fontawesome5', () => {
  const tex = readFileSync(new URL(`../public/${TEX_FILE}`, import.meta.url), 'utf8');
  const sty = iconPackage(tex);
  for (const [command] of tex.matchAll(/\\fa[A-Z][A-Za-z]*/g)) {
    assert.ok(sty.includes(`\\newcommand*{${command}}`), command);
  }
  assert.doesNotMatch(useIconPackage(tex), /^[^%\n]*\{fontawesome5\}/m);
});

test('a commented-out fontawesome5 line is left alone', () => {
  const commented = String.raw`% \usepackage{fontawesome5}`;
  assert.equal(useIconPackage(commented), commented);
});

test('both output streams of the compiler are shown, so a long first run is not silent', async () => {
  await withPublicDir(async (publicDir) => {
    const shown: string[] = [];
    const chatty = async (config: CompileConfig & { onStdout?: (chunk: string) => void; onStderr?: (chunk: string) => void }) => {
      config.onStdout?.('note: downloading article.cls');
      config.onStderr?.('warning: something');
      return fakeCompiler('%PDF-1.5')(config);
    };
    await buildResume({ publicDir, compile: chatty, onOutput: (chunk: string) => shown.push(chunk) });
    assert.deepEqual(shown, ['note: downloading article.cls', 'warning: something']);
  });
});

test('a failed compile throws its reason and keeps the previous PDF', async () => {
  await withPublicDir(async (publicDir) => {
    writeFileSync(join(publicDir, PDF_FILE), '%PDF-1.5 old');
    const failing = async () => ({ success: false, exitCode: 1, pdfPath: null, failure: { message: 'Undefined control sequence' } });
    await assert.rejects(buildResume({ publicDir, compile: failing }), /Undefined control sequence/);
    assert.equal(readFileSync(join(publicDir, PDF_FILE), 'utf8'), '%PDF-1.5 old');
  });
});

test('output that is not a PDF is rejected', async () => {
  await withPublicDir(async (publicDir) => {
    await assert.rejects(buildResume({ publicDir, compile: fakeCompiler('<html>') }), /not a PDF/);
    assert.equal(existsSync(join(publicDir, PDF_FILE)), false);
  });
});
