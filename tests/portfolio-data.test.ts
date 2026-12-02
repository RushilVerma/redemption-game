import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { resumeData } from '../src/portfolio/portfolio-data.ts';

test('the resume download points at a plain file name, not a path or URL', () => {
  const path = resumeData.pdfPath;
  assert.match(path, /^[\w.-]+\.pdf$/i, 'expected a bare file name ending in .pdf');
  assert.ok(!path.startsWith('/') && !path.includes('..') && !path.includes('://'));
});

test('the resume download is a real PDF in public/, so the button never 404s', () => {
  const file = readFileSync(new URL(`../public/${resumeData.pdfPath}`, import.meta.url));
  assert.ok(file.length > 1000, 'the PDF should not be empty');
  assert.equal(file.subarray(0, 5).toString('latin1'), '%PDF-');
});
