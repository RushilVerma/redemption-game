import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  ResumeParseError,
  inlineText,
  lengthToPoints,
  normalizeText,
  parseResume,
  stripComments
} from '../src/resume/latex.ts';
import type { Inline, ResumeDocument } from '../src/resume/latex.ts';

const REAL_TEX = readFileSync(new URL('../public/Rushil_Verma_MLGPU.tex', import.meta.url), 'utf8');
const SAMPLE_TEX = readFileSync(new URL('./fixtures/resume-sample.tex', import.meta.url), 'utf8');
const POINTS_PER_CM = 72.27 / 2.54;

function assertClose(actual: number | undefined, expected: number): void {
  assert.ok(actual !== undefined && Math.abs(actual - expected) < 1e-9, `${actual} should be ${expected}`);
}

function wrap(body: string, preamble = ''): string {
  return `\\documentclass[10pt, letterpaper]{article}\n${preamble}\n\\begin{document}\n${body}\n\\end{document}\n`;
}

function allText(document: ResumeDocument): string {
  const parts: string[] = [];
  const collect = (inlines: readonly Inline[]): void => parts.push(inlineText(inlines));
  for (const section of document.sections) {
    parts.push(section.title);
    for (const entry of section.entries) {
      if (entry.right) {
        collect(entry.right);
      }
      for (const part of entry.parts) {
        if (part.kind === 'paragraph') {
          collect(part.inlines);
        } else {
          part.items.forEach(collect);
        }
      }
    }
  }
  return parts.join('\n');
}

// --- The real resume ---------------------------------------------------------------------
// These hold for any content, so editing the resume only fails them if the page cannot draw it.

test('the real resume parses with no warnings', () => {
  const document = parseResume(REAL_TEX);
  assert.deepEqual(document.warnings, []);
});

test('the real resume has a name, links the page can open, filled sections and no leaked LaTeX', () => {
  const document = parseResume(REAL_TEX);
  assert.ok(document.header && document.header.name !== '');
  assert.ok(document.header.items.length > 0);
  for (const item of document.header.items) {
    assert.ok(item.href === null || /^(https?:|mailto:|tel:)/.test(item.href), `${item.href} is not a link the page opens`);
  }
  assert.ok(document.sections.length > 0);
  for (const section of document.sections) {
    assert.ok(section.title !== '' && section.entries.length > 0, `section "${section.title}" is empty`);
  }
  assert.equal(/\[A-Za-z&%$]/.test(allText(document)), false, 'no raw LaTeX commands should leak into the text');
});

// --- A frozen sample of the template -----------------------------------------------------

test('page settings come from the preamble: letter paper, margins, 10 pt, primary colour', () => {
  const { page, primaryColor, title, author } = parseResume(SAMPLE_TEX);
  assert.equal(page.fontSizePoints, 10);
  assert.equal(page.widthCm, 21.59);
  assert.equal(page.heightCm, 27.94);
  assert.ok(Math.abs(page.marginTopCm - 1.3) < 1e-9);
  assert.ok(Math.abs(page.marginBottomCm - 1.3) < 1e-9);
  assert.ok(Math.abs(page.marginLeftCm - 1.6) < 1e-9);
  assert.ok(Math.abs(page.marginRightCm - 1.6) < 1e-9);
  assert.equal(primaryColor, '#004f90');
  assert.equal(title, "Alex Example's CV");
  assert.equal(author, 'Alex Example');
});

test('the header has the name at 24 pt and five contact items with icons and links', () => {
  const { header } = parseResume(SAMPLE_TEX);
  assert.ok(header);
  assert.equal(header.name, 'Alex Example');
  assert.equal(header.nameSizePoints, 24);
  assert.deepEqual(header.items.map((item) => item.icon), ['location', 'email', 'phone', 'linkedin', 'github']);
  assert.deepEqual(header.items.map((item) => item.label), [
    'Hyderabad, India',
    'alex@example.com',
    '+00 1234567890',
    'alex-example',
    'alex-example'
  ]);
  assert.deepEqual(header.items.map((item) => item.href), [
    null,
    'mailto:alex@example.com',
    'tel:+00-1234567890',
    'https://linkedin.com/in/alex-example',
    'https://github.com/alex-example'
  ]);
  // Each item is padded by \kern 0.1 cm on the sides that touch another item.
  assertClose(header.items[0]!.gapAfter, 0.1 * POINTS_PER_CM);
  assert.equal(header.items[0]!.gapBefore, 0);
  assertClose(header.items[2]!.gapBefore, 0.1 * POINTS_PER_CM);
  // \vspace{0.3 cm} under the name, and \hspace*{0.13cm} between each icon and its label.
  assertClose(header.nameGapPoints, 0.3 * POINTS_PER_CM);
  for (const item of header.items) {
    assertClose(item.iconGapPoints, 0.13 * POINTS_PER_CM);
  }
});

test('entry and section spacing come from the preamble', () => {
  const { layout } = parseResume(SAMPLE_TEX);
  assertClose(layout.rightColumnPoints, 4.5 * POINTS_PER_CM);
  assert.equal(layout.sectionLeftPoints, -1);
  assertClose(layout.sectionBeforePoints, 0.22 * POINTS_PER_CM);
  assertClose(layout.sectionAfterPoints, 0.15 * POINTS_PER_CM);
  assert.equal(layout.baselineSkipPoints, 12);
});

test('the footer is the text of the custom page style, set in italics', () => {
  const { footer, page } = parseResume(SAMPLE_TEX);
  assert.ok(footer);
  assert.equal(inlineText(footer).trim(), 'Alex Example - Page 1 of 1');
  assert.ok(footer.some((inline) => inline.kind === 'italic'));
  assertClose(page.footSkipCm, 0.6);
});

test('a document whose page style is empty has no footer', () => {
  const document = parseResume(wrap('\\section{S}', '\\pagestyle{empty}'));
  assert.equal(document.footer, null);
});

test('the sections are in the order of the file', () => {
  const { sections } = parseResume(SAMPLE_TEX);
  assert.deepEqual(sections.map((section) => section.title), [
    'Summary',
    'Skills',
    'Professional Experience',
    'Education',
    'Certifications & Awards'
  ]);
});

test('skills are four paragraphs that each start with a bold label', () => {
  const skills = parseResume(SAMPLE_TEX).sections.find((section) => section.title === 'Skills');
  assert.ok(skills);
  const parts = skills.entries[0]!.parts;
  assert.equal(parts.length, 4);
  for (const part of parts) {
    assert.equal(part.kind, 'paragraph');
    assert.equal(part.kind === 'paragraph' && part.inlines[0]?.kind, 'bold');
  }
  assert.equal(inlineText((parts[0] as { inlines: Inline[] }).inlines).startsWith('Programming: C/C++'), true);
});

test('experience is two-column headings each followed by a list of three highlights', () => {
  const experience = parseResume(SAMPLE_TEX).sections.find((section) => section.title === 'Professional Experience');
  assert.ok(experience);
  assert.equal(experience.entries.length, 4);

  const [qualcommHead, qualcommList, samsungHead, samsungList] = experience.entries;
  assert.equal(inlineText(qualcommHead!.right!), 'February 2026 \u2013 Present');
  assert.equal(inlineText(samsungHead!.right!), 'July 2022 \u2013 January 2026');
  assert.equal(qualcommHead!.right !== null && qualcommList!.right === null, true);

  const lists = [qualcommList!, samsungList!].map((entry) => entry.parts[0]!);
  for (const list of lists) {
    assert.equal(list.kind, 'list');
    assert.equal(list.kind === 'list' && list.items.length, 3);
  }

  // \vspace{0.2 cm} sits before the second job.
  assert.ok(Math.abs(samsungHead!.spaceBefore - (0.2 * 72.27) / 2.54) < 1e-9);
  assert.equal(qualcommHead!.spaceBefore, 0);
});

test('highlight items keep their forced line breaks and bold runs', () => {
  const experience = parseResume(SAMPLE_TEX).sections.find((section) => section.title === 'Professional Experience');
  const list = experience!.entries[1]!.parts[0]!;
  assert.equal(list.kind, 'list');
  const first = (list as { items: Inline[][] }).items[0]!;
  // Title\\ Develop...\\ Enabled...\\ Tuned...: three forced breaks in the first Qualcomm bullet.
  assert.equal(first.filter((inline) => inline.kind === 'break').length, 3);
  assert.equal(first[0]?.kind, 'bold');
});

test('list spacing comes from the preamble definitions', () => {
  const { sections } = parseResume(SAMPLE_TEX);
  const experienceList = sections[2]!.entries[1]!.parts[0]!;
  const awardsList = sections[4]!.entries[0]!.parts[0]!;
  assert.equal(experienceList.kind, 'list');
  assert.equal(awardsList.kind, 'list');
  const cmPoints = 72.27 / 2.54;
  if (experienceList.kind === 'list' && awardsList.kind === 'list') {
    // highlights: leftmargin = 0.4 cm + 10 pt, topsep = 0.10 cm
    assert.ok(Math.abs(experienceList.leftMarginPoints - (0.4 * cmPoints + 10)) < 1e-9);
    assert.ok(Math.abs(experienceList.topsepPoints - 0.1 * cmPoints) < 1e-9);
    // highlightsforbulletentries: leftmargin = 10 pt
    assert.equal(awardsList.leftMarginPoints, 10);
    assert.equal(awardsList.items.length, 3);
  }
});

test('TeX escapes and symbols come out as plain characters', () => {
  const text = allText(parseResume(SAMPLE_TEX));
  assert.ok(text.includes('Samsung R&D Institute Delhi, Noida'), 'the \\& escape');
  assert.ok(text.includes('Certifications & Awards'));
  assert.ok(text.includes('25%'), 'the \\% escape');
  assert.ok(text.includes('\u223c180 failing layers to 0'), 'the $\\sim$ math symbol');
  assert.ok(text.includes('Best of Show Award, ISE 2025 \u2013 Samsung'), 'a literal en dash is kept');
  assert.equal(/\\[A-Za-z&%$]/.test(text), false, 'no raw LaTeX commands should leak into the text');
});

// --- Pieces ------------------------------------------------------------------------------

test('lengths: units, sums and differences', () => {
  const cm = 72.27 / 2.54;
  assert.equal(lengthToPoints('24 pt'), 24);
  assert.ok(Math.abs((lengthToPoints('1.3 cm') ?? 0) - 1.3 * cm) < 1e-9);
  assert.ok(Math.abs((lengthToPoints('0.4 cm + 10pt') ?? 0) - (0.4 * cm + 10)) < 1e-9);
  assert.equal(lengthToPoints('0.3 cm - 0.3 cm'), 0);
  assert.equal(lengthToPoints('2em', 10), 20);
  assert.equal(lengthToPoints('1pt+2pt'), 3);
  assert.equal(lengthToPoints(''), null);
  assert.equal(lengthToPoints('wide'), null);
  assert.equal(lengthToPoints('3 cm junk'), null);
});

test('comments are removed the way TeX does, keeping escaped percent signs', () => {
  const { text } = stripComments('a 100\\% sure % trailing\n   next line\n% whole-line comment\nlast');
  assert.equal(text, 'a 100\\% sure next line\nlast');
});

test('stripComments remembers original line numbers', () => {
  const { text, lineOf } = stripComments('one % c\ntwo\n% c\nthree');
  assert.equal(text, 'one two\nthree');
  assert.equal(lineOf[text.indexOf('two')], 2);
  assert.equal(lineOf[text.indexOf('three')], 4);
});

test('text normalisation: dashes, quotes, ties and spaces', () => {
  assert.equal(normalizeText('a -- b --- c'), 'a \u2013 b \u2014 c');
  assert.equal(normalizeText("``quoted'' it's"), '\u201cquoted\u201d it\u2019s');
  assert.equal(normalizeText('a~b   c\n d'), 'a\u00a0b c d');
});

// --- Small documents ---------------------------------------------------------------------

test('a minimal document parses into one section with one paragraph', () => {
  const document = parseResume(wrap('\\section{Hello}\n\\begin{onecolentry}\nPlain \\textbf{bold \\textit{both}} text.\n\\end{onecolentry}'));
  assert.deepEqual(document.warnings.filter((warning) => !warning.includes('primaryColor')), []);
  assert.equal(document.sections.length, 1);
  const part = document.sections[0]!.entries[0]!.parts[0]!;
  assert.equal(part.kind, 'paragraph');
  assert.equal(part.kind === 'paragraph' && inlineText(part.inlines), 'Plain bold both text.');
});

test('an unsupported command is reported but its text is kept', () => {
  const document = parseResume(wrap('\\section{S}\n\\begin{onecolentry}\nKeep \\frobnicate{this text} please\n\\end{onecolentry}'));
  assert.ok(document.warnings.some((warning) => warning.includes('\\frobnicate')));
  assert.ok(allText(document).includes('this text'));
});

test('a link keeps its exact URL and knows whether it has an arrow', () => {
  const document = parseResume(wrap('\\section{S}\n\\begin{onecolentry}\n\\href{https://example.com/a--b~c}{site}\n\\end{onecolentry}'));
  const part = document.sections[0]!.entries[0]!.parts[0]!;
  const link = part.kind === 'paragraph' ? part.inlines[0] : null;
  assert.equal(link?.kind, 'link');
  assert.equal(link?.kind === 'link' && link.href, 'https://example.com/a--b~c');
  assert.equal(link?.kind === 'link' && link.arrow, true);
});

test('a missing begin/end document is an error', () => {
  assert.throws(() => parseResume('\\documentclass{article} nothing here'), ResumeParseError);
});

test('an unclosed environment reports the line it started on', () => {
  const source = wrap('\\section{S}\n\\begin{onecolentry}\nnever closed');
  assert.throws(() => parseResume(source), (error: unknown) => error instanceof ResumeParseError && /onecolentry/.test(error.message));
});

test('an unbalanced brace is an error with a line number', () => {
  const source = wrap('\\section{S}\n\\begin{onecolentry}\n\\textbf{oops\n\\end{onecolentry}');
  assert.throws(() => parseResume(source), (error: unknown) => error instanceof ResumeParseError && error.line !== null);
});

test('Windows line endings parse the same as Unix ones', () => {
  const unix = parseResume(REAL_TEX.replace(/\r\n/g, '\n'));
  const windows = parseResume(REAL_TEX.replace(/\r?\n/g, '\r\n'));
  assert.deepEqual(windows, unix);
});
