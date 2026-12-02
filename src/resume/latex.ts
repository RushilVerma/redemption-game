/**
 * A small LaTeX reader for the resume template in `public/Rushil_Verma_MLGPU.tex`. Pure TypeScript with no
 * DOM or engine imports, so it is unit-tested in TexNode.
 *
 * It is deliberately not a general LaTeX engine. It understands the subset this template uses: the preamble
 * settings that affect layout (paper, margins, font size, colour, list spacing), the custom environments
 * (`header`, `onecolentry`, `twocolentry`, `highlights`), sections, links, bold and italic text, icons,
 * simple spacing commands and a few escapes and math symbols. Anything else is kept as plain text and reported
 * in `ResumeDocument.warnings`, so an unsupported edit shows up in tests and the console instead of vanishing.
 */
import type { IconName } from './icons.ts';

// ---------------------------------------------------------------------------------------------
// Public model
// ---------------------------------------------------------------------------------------------

export type Inline =
  | { kind: 'text'; text: string }
  | { kind: 'bold'; children: Inline[] }
  | { kind: 'italic'; children: Inline[] }
  | { kind: 'underline'; children: Inline[] }
  | { kind: 'sup'; children: Inline[] }
  | { kind: 'sub'; children: Inline[] }
  | { kind: 'nowrap'; children: Inline[] }
  /** `arrow` links get the small external-link icon after them; `black` links ignore the primary colour. */
  | { kind: 'link'; href: string; arrow: boolean; black: boolean; children: Inline[] }
  | { kind: 'icon'; name: IconName }
  /** Horizontal space in TeX points. */
  | { kind: 'space'; points: number }
  | { kind: 'break' };

export interface HeaderItem {
  icon: IconName | null;
  href: string | null;
  /** The item's link is set in black rather than the primary colour. */
  black: boolean;
  label: string;
  /** Extra horizontal space before and after the item, in TeX points (from `\kern`). */
  gapBefore: number;
  gapAfter: number;
  /** Space between the icon and the label, in TeX points (from `\hspace*`). */
  iconGapPoints: number;
}

export interface ResumeHeader {
  name: string;
  nameSizePoints: number;
  /** Vertical space between the name and the contact line (from `\vspace`), in TeX points. */
  nameGapPoints: number;
  items: HeaderItem[];
}

/** Spacing the template sets in its preamble, in TeX points. */
export interface ResumeLayout {
  /** Width of the right-hand column of a two-column entry. */
  rightColumnPoints: number;
  /** `\titlespacing{\section}`: left shift, space above and space below the section title. */
  sectionLeftPoints: number;
  sectionBeforePoints: number;
  sectionAfterPoints: number;
  /** Line pitch of the normal text. */
  baselineSkipPoints: number;
}

export type EntryPart =
  | { kind: 'paragraph'; inlines: Inline[] }
  | { kind: 'list'; leftMarginPoints: number; topsepPoints: number; parsepPoints: number; items: Inline[][] };

export interface Entry {
  /**
   * Vertical space requested by a `\vspace` before this entry, in TeX points. This is the whole gap: the
   * template's entry environments are `adjustwidth` lists, which set `\topsep` to zero.
   */
  spaceBefore: number;
  /** Right-hand column of a `twocolentry`, or null for a `onecolentry`. */
  right: Inline[] | null;
  parts: EntryPart[];
}

export interface ResumeSection {
  title: string;
  entries: Entry[];
}

export interface PageSettings {
  widthCm: number;
  heightCm: number;
  marginTopCm: number;
  marginBottomCm: number;
  marginLeftCm: number;
  marginRightCm: number;
  /** Distance from the bottom of the text area to the footer's baseline. */
  footSkipCm: number;
  fontSizePoints: number;
}

export interface ResumeDocument {
  title: string | null;
  author: string | null;
  page: PageSettings;
  layout: ResumeLayout;
  /** The template's `primaryColor` as a CSS colour. */
  primaryColor: string;
  header: ResumeHeader | null;
  sections: ResumeSection[];
  /** The page footer from the template's custom page style, or null if the pages have none. */
  footer: Inline[] | null;
  /** Constructs the reader did not understand. Empty for a fully supported file. */
  warnings: string[];
}

export class ResumeParseError extends Error {
  readonly line: number | null;

  constructor(message: string, line: number | null = null) {
    super(line === null ? message : `${message} (line ${line})`);
    this.name = 'ResumeParseError';
    this.line = line;
  }
}

// ---------------------------------------------------------------------------------------------
// Lengths
// ---------------------------------------------------------------------------------------------

/** TeX points per unit. */
const POINTS_PER_UNIT: Readonly<Record<string, number>> = {
  pt: 1,
  bp: 72.27 / 72,
  in: 72.27,
  cm: 72.27 / 2.54,
  mm: 72.27 / 25.4
};

/**
 * Evaluates a TeX length expression such as `0.3 cm - 0.3 cm` or `0.4 cm + 10pt` to TeX points.
 * Returns null if the text is not a sum of plain lengths. `em` and `ex` are relative to `fontSizePoints`.
 */
export function lengthToPoints(expression: string, fontSizePoints = 10): number | null {
  const pattern = /([+-]?)\s*(\d*\.?\d+)\s*(pt|bp|in|cm|mm|em|ex)/gy;
  const text = expression.trim();
  if (text.length === 0) {
    return null;
  }

  let total = 0;
  let consumed = 0;
  let sign = 1;
  for (let match = pattern.exec(text); match !== null; match = pattern.exec(text)) {
    sign = match[1] === '-' ? -1 : 1;
    const value = Number(match[2]);
    const unit = match[3]!;
    const points = unit === 'em' ? value * fontSizePoints : unit === 'ex' ? value * fontSizePoints * 0.43 : value * POINTS_PER_UNIT[unit]!;
    total += sign * points;
    consumed = pattern.lastIndex;
    // Allow whitespace before the next term.
    while (consumed < text.length && /\s/.test(text[consumed]!)) {
      consumed += 1;
    }
    pattern.lastIndex = consumed;
  }

  return consumed === text.length ? total : null;
}

export function pointsToCm(points: number): number {
  return (points * 2.54) / 72.27;
}

export function cmToPoints(cm: number): number {
  return (cm * 72.27) / 2.54;
}

// ---------------------------------------------------------------------------------------------
// Comments
// ---------------------------------------------------------------------------------------------

interface StrippedSource {
  text: string;
  /** For each character of `text`, its 1-based line number in the original file. */
  lineOf: number[];
}

/**
 * Removes `%` comments the way TeX does: the comment, the line break after it and the leading spaces of the
 * next line all disappear, so `\mbox{..}%` joins two lines without a space. `\%` is kept.
 */
export function stripComments(source: string): StrippedSource {
  let text = '';
  const lineOf: number[] = [];
  let line = 1;
  let index = 0;

  const push = (character: string): void => {
    text += character;
    lineOf.push(line);
  };

  while (index < source.length) {
    const character = source[index]!;

    if (character === '\\' && index + 1 < source.length) {
      push(character);
      index += 1;
      push(source[index]!);
      if (source[index] === '\n') {
        line += 1;
      }
      index += 1;
      continue;
    }

    if (character === '%') {
      while (index < source.length && source[index] !== '\n') {
        index += 1;
      }
      if (index < source.length) {
        index += 1;
        line += 1;
      }
      while (index < source.length && (source[index] === ' ' || source[index] === '\t')) {
        index += 1;
      }
      continue;
    }

    push(character);
    if (character === '\n') {
      line += 1;
    }
    index += 1;
  }

  return { text, lineOf };
}

// ---------------------------------------------------------------------------------------------
// Generic syntax tree
// ---------------------------------------------------------------------------------------------

type TexNode =
  | { t: 'text'; v: string; pos: number }
  | { t: 'cmd'; name: string; star: boolean; args: TexNode[][]; opts: string[]; dim: number | null; pos: number }
  | { t: 'group'; children: TexNode[]; pos: number }
  | { t: 'math'; v: string; pos: number }
  | { t: 'env'; name: string; args: TexNode[][]; opts: string[]; children: TexNode[]; pos: number }
  | { t: 'par'; pos: number };

interface CommandSpec {
  /** Number of mandatory arguments. */
  args: number;
  /** Number of optional `[..]` arguments that may precede them. */
  opts?: number;
}

/** Commands whose arguments must be consumed so they are not mistaken for text. Unknown commands take none. */
const COMMANDS: Readonly<Record<string, CommandSpec>> = {
  textbf: { args: 1 },
  textit: { args: 1 },
  emph: { args: 1 },
  underline: { args: 1 },
  href: { args: 2 },
  hrefWithoutArrow: { args: 2 },
  url: { args: 1 },
  section: { args: 1 },
  vspace: { args: 1 },
  hspace: { args: 1 },
  mbox: { args: 1 },
  fontsize: { args: 2 },
  color: { args: 1 },
  textcolor: { args: 2 },
  newcommand: { args: 2 },
  renewcommand: { args: 2 },
  newsavebox: { args: 1 },
  sbox: { args: 2 },
  newenvironment: { args: 3, opts: 1 },
  setlength: { args: 2 },
  textsuperscript: { args: 1 },
  textsubscript: { args: 1 }
};

const ENVIRONMENTS: Readonly<Record<string, CommandSpec>> = {
  twocolentry: { args: 1, opts: 1 },
  twocolheadercontainer: { args: 1, opts: 1 }
};

/** Commands that change fonts, sizes or colour for what follows. They have no visible effect here. */
const IGNORED_SWITCHES: ReadonlySet<string> = new Set([
  'selectfont', 'footnotesize', 'normalsize', 'small', 'large', 'Large', 'LARGE', 'huge', 'Huge', 'tiny', 'scriptsize',
  'bfseries', 'itshape', 'rmfamily', 'noindent', 'centering', 'raggedleft', 'raggedright', 'par', 'strut', 'relax',
  'unskip', 'ignorespaces', 'newpage', 'clearpage', 'linespread', 'ifPDFTeX', 'fi'
]);

/** Commands that define things the page does not draw. Their arguments are skipped without warnings. */
const IGNORED_DEFINITIONS: ReadonlySet<string> = new Set([
  'newcommand', 'renewcommand', 'newsavebox', 'sbox', 'newenvironment', 'setlength', 'color', 'fontsize'
]);

const ICON_COMMANDS: Readonly<Record<string, IconName>> = {
  faMapMarker: 'location',
  faMapMarkerAlt: 'location',
  faEnvelope: 'email',
  faPhone: 'phone',
  faPhoneAlt: 'phone',
  faLinkedin: 'linkedin',
  faLinkedinIn: 'linkedin',
  faGithub: 'github',
  faExternalLink: 'external-link',
  faExternalLinkAlt: 'external-link'
};

const LIST_ENVIRONMENTS: ReadonlySet<string> = new Set(['highlights', 'highlightsforbulletentries', 'itemize']);

const ESCAPES: Readonly<Record<string, string>> = {
  '&': '&',
  '%': '%',
  '$': '$',
  '#': '#',
  '_': '_',
  '{': '{',
  '}': '}',
  ' ': ' ',
  ',': ' ',
  ';': ' ',
  ':': ' ',
  '!': '',
  '-': '',
  '/': '',
  '@': ''
};

const SYMBOL_COMMANDS: Readonly<Record<string, string>> = {
  ldots: '…',
  dots: '…',
  textbackslash: '\\',
  textasciitilde: '~',
  textbullet: '•',
  textendash: '–',
  textemdash: '—',
  LaTeX: 'LaTeX',
  TeX: 'TeX'
};

const MATH_SYMBOLS: Readonly<Record<string, string>> = {
  sim: '∼',
  approx: '≈',
  times: '×',
  cdot: '·',
  pm: '±',
  le: '≤',
  leq: '≤',
  ge: '≥',
  geq: '≥',
  neq: '≠',
  ne: '≠',
  rightarrow: '→',
  to: '→',
  leftarrow: '←',
  circ: '∘',
  bullet: '•',
  infty: '∞',
  degree: '°',
  mu: 'μ',
  alpha: 'α',
  beta: 'β',
  '%': '%',
  '&': '&',
  '$': '$'
};

function isLetter(character: string | undefined): boolean {
  return character !== undefined && /[A-Za-z]/.test(character);
}

class TreeParser {
  pos = 0;
  private readonly src: string;
  private readonly lineOf: number[];
  readonly warnings: string[];

  constructor(src: string, lineOf: number[], warnings: string[]) {
    this.src = src;
    this.lineOf = lineOf;
    this.warnings = warnings;
  }

  line(position: number): number {
    return this.lineOf[Math.min(position, this.lineOf.length - 1)] ?? 1;
  }

  fail(message: string, position: number): never {
    throw new ResumeParseError(message, this.line(position));
  }

  private skipSpaces(): void {
    while (this.pos < this.src.length && /\s/.test(this.src[this.pos]!)) {
      this.pos += 1;
    }
  }

  /** Reads `{...}` raw (balanced, escapes respected), returning the inside text. */
  readRawGroup(): string {
    this.skipSpaces();
    if (this.src[this.pos] !== '{') {
      this.fail('Expected {', this.pos);
    }
    const start = this.pos;
    let depth = 0;
    let index = this.pos;
    while (index < this.src.length) {
      const character = this.src[index]!;
      if (character === '\\') {
        index += 2;
        continue;
      }
      if (character === '{') {
        depth += 1;
      } else if (character === '}') {
        depth -= 1;
        if (depth === 0) {
          this.pos = index + 1;
          return this.src.slice(start + 1, index);
        }
      }
      index += 1;
    }
    return this.fail('Unclosed { group', start);
  }

  /** Reads an optional `[...]` argument if one follows (after spaces), as raw text. */
  private readOptional(): string | null {
    const saved = this.pos;
    this.skipSpaces();
    if (this.src[this.pos] !== '[') {
      this.pos = saved;
      return null;
    }
    const end = this.src.indexOf(']', this.pos);
    if (end === -1) {
      this.fail('Unclosed [ option', this.pos);
    }
    const value = this.src.slice(this.pos + 1, end);
    this.pos = end + 1;
    return value;
  }

  /** A mandatory argument: a `{group}`, a single control sequence, or a single character. */
  private readArgument(): TexNode[] {
    this.skipSpaces();
    const start = this.pos;
    const character = this.src[this.pos];
    if (character === '{') {
      this.pos += 1;
      return this.parseNodes({ kind: 'brace' });
    }
    if (character === '\\') {
      this.pos += 1;
      let name = '';
      while (isLetter(this.src[this.pos])) {
        name += this.src[this.pos];
        this.pos += 1;
      }
      if (name === '') {
        name = this.src[this.pos] ?? '';
        this.pos += 1;
      }
      return [{ t: 'cmd', name, star: false, args: [], opts: [], dim: null, pos: start }];
    }
    if (character === undefined) {
      this.fail('Missing argument at end of file', start);
    }
    this.pos += 1;
    return [{ t: 'text', v: character, pos: start }];
  }

  /** Reads a TeX dimension such as `0.1 cm` straight from the source (used by `\kern`). */
  private readDimension(): number | null {
    const match = /^\s*([+-]?\s*\d*\.?\d+\s*(?:pt|bp|in|cm|mm|em|ex))/.exec(this.src.slice(this.pos, this.pos + 40));
    if (!match) {
      return null;
    }
    this.pos += match[0].length;
    return lengthToPoints(match[1]!);
  }

  private flushText(raw: string, start: number, nodes: TexNode[]): void {
    if (raw === '') {
      return;
    }
    nodes.push({ t: 'text', v: normalizeText(raw), pos: start });
  }

  parseNodes(until: { kind: 'eof' } | { kind: 'brace' } | { kind: 'env'; name: string }): TexNode[] {
    const nodes: TexNode[] = [];
    let raw = '';
    let rawStart = this.pos;

    const flush = (): void => {
      this.flushText(raw, rawStart, nodes);
      raw = '';
    };

    while (this.pos < this.src.length) {
      const character = this.src[this.pos]!;

      if (character === '}') {
        if (until.kind === 'brace') {
          flush();
          this.pos += 1;
          return nodes;
        }
        this.fail('Unexpected }', this.pos);
      }

      if (character === '{') {
        flush();
        const start = this.pos;
        this.pos += 1;
        nodes.push({ t: 'group', children: this.parseNodes({ kind: 'brace' }), pos: start });
        rawStart = this.pos;
        continue;
      }

      if (character === '$') {
        flush();
        const start = this.pos;
        if (this.src[this.pos + 1] === '$') {
          this.fail('Display math ($$) is not supported', start);
        }
        const end = this.src.indexOf('$', this.pos + 1);
        if (end === -1) {
          this.fail('Unclosed $ math', start);
        }
        nodes.push({ t: 'math', v: this.src.slice(this.pos + 1, end), pos: start });
        this.pos = end + 1;
        rawStart = this.pos;
        continue;
      }

      if (/\s/.test(character)) {
        // A run of whitespace is a space; two or more line breaks in it end a paragraph.
        let newlines = 0;
        let end = this.pos;
        while (end < this.src.length && /\s/.test(this.src[end]!)) {
          if (this.src[end] === '\n') {
            newlines += 1;
          }
          end += 1;
        }
        if (newlines >= 2) {
          flush();
          nodes.push({ t: 'par', pos: this.pos });
          this.pos = end;
          rawStart = this.pos;
        } else {
          if (raw === '') {
            rawStart = this.pos;
          }
          raw += ' ';
          this.pos = end;
        }
        continue;
      }

      if (character !== '\\') {
        if (raw === '') {
          rawStart = this.pos;
        }
        raw += character;
        this.pos += 1;
        continue;
      }

      // A backslash: control word or control symbol.
      flush();
      const start = this.pos;
      this.pos += 1;
      const next = this.src[this.pos];

      if (!isLetter(next)) {
        this.pos += 1;
        if (next === '\\') {
          // Line break, with optional `*` and `[length]`.
          if (this.src[this.pos] === '*') {
            this.pos += 1;
          }
          this.readOptional();
          nodes.push({ t: 'cmd', name: '\\', star: false, args: [], opts: [], dim: null, pos: start });
        } else if (next !== undefined && next in ESCAPES) {
          const escaped = ESCAPES[next]!;
          if (escaped !== '') {
            nodes.push({ t: 'text', v: escaped, pos: start });
          }
        } else if (next === '(' || next === ')' || next === '[' || next === ']') {
          this.warnings.push(`Math delimiter \\${next} is not supported (line ${this.line(start)})`);
        } else {
          nodes.push({ t: 'cmd', name: next ?? '', star: false, args: [], opts: [], dim: null, pos: start });
        }
        rawStart = this.pos;
        continue;
      }

      let name = '';
      while (isLetter(this.src[this.pos])) {
        name += this.src[this.pos];
        this.pos += 1;
      }
      let star = false;
      if (this.src[this.pos] === '*') {
        star = true;
        this.pos += 1;
      }
      // TeX ignores spaces after a control word.
      this.skipSpaces();

      if (name === 'begin') {
        const envName = this.readRawGroup().trim();
        const spec = ENVIRONMENTS[envName] ?? { args: 0 };
        const opts: string[] = [];
        for (let option = 0; option < (spec.opts ?? 0); option += 1) {
          const value = this.readOptional();
          if (value !== null) {
            opts.push(value);
          }
        }
        const args: TexNode[][] = [];
        for (let argument = 0; argument < spec.args; argument += 1) {
          args.push(this.readArgument());
        }
        const children = this.parseNodes({ kind: 'env', name: envName });
        nodes.push({ t: 'env', name: envName, args, opts, children, pos: start });
        rawStart = this.pos;
        continue;
      }

      if (name === 'end') {
        const envName = this.readRawGroup().trim();
        if (until.kind === 'env' && until.name === envName) {
          return nodes;
        }
        this.fail(`Unexpected \\end{${envName}}`, start);
      }

      if (name === 'kern') {
        const points = this.readDimension();
        nodes.push({ t: 'cmd', name, star, args: [], opts: [], dim: points, pos: start });
        rawStart = this.pos;
        continue;
      }

      const spec = COMMANDS[name];
      if (!spec) {
        // A control word with no arguments.
        nodes.push({ t: 'cmd', name, star, args: [], opts: [], dim: null, pos: start });
        rawStart = this.pos;
        continue;
      }

      const opts: string[] = [];
      for (let option = 0; option < (spec.opts ?? 0); option += 1) {
        const value = this.readOptional();
        if (value !== null) {
          opts.push(value);
        }
      }
      const args: TexNode[][] = [];
      for (let argument = 0; argument < spec.args; argument += 1) {
        args.push(this.readArgument());
      }
      nodes.push({ t: 'cmd', name, star, args, opts, dim: null, pos: start });
      rawStart = this.pos;
    }

    flush();
    if (until.kind === 'brace') {
      this.fail('Unclosed { group', this.pos);
    }
    if (until.kind === 'env') {
      this.fail(`Missing \\end{${until.name}}`, this.pos);
    }
    return nodes;
  }
}

/** Ligatures and quotes as TeX sets them, plus space collapsing. */
export function normalizeText(raw: string): string {
  return raw
    .replace(/---/g, '—')
    .replace(/--/g, '–')
    .replace(/``/g, '“')
    .replace(/''/g, '”')
    .replace(/`/g, '‘')
    .replace(/'/g, '’')
    .replace(/~/g, ' ')
    .replace(/[ \t\r\n]+/g, ' ');
}

// ---------------------------------------------------------------------------------------------
// Nodes to inline content
// ---------------------------------------------------------------------------------------------

class Interpreter {
  private readonly lineOf: number[];
  readonly warnings: string[];
  private readonly fontSizePoints: number;

  constructor(lineOf: number[], warnings: string[], fontSizePoints: number) {
    this.lineOf = lineOf;
    this.warnings = warnings;
    this.fontSizePoints = fontSizePoints;
  }

  private warn(message: string, position: number): void {
    const line = this.lineOf[Math.min(position, this.lineOf.length - 1)] ?? 1;
    const text = `${message} (line ${line})`;
    if (!this.warnings.includes(text)) {
      this.warnings.push(text);
    }
  }

  /** Plain text of some nodes, with commands dropped. Used for arguments such as URLs and lengths. */
  plain(nodes: readonly TexNode[]): string {
    let result = '';
    for (const node of nodes) {
      if (node.t === 'text' || node.t === 'math') {
        result += node.v;
      } else if (node.t === 'group') {
        result += this.plain(node.children);
      } else if (node.t === 'cmd') {
        result += node.args.map((argument) => this.plain(argument)).join('');
      }
    }
    return result;
  }

  /** A URL argument exactly as written: undoes the dash, quote and tilde conversions text gets. */
  rawUrl(nodes: readonly TexNode[]): string {
    return this.plain(nodes)
      .replace(/—/g, '---')
      .replace(/–/g, '--')
      .replace(/’/g, "'")
      .replace(/ /g, '~')
      .replace(/\s+/g, '')
      .trim();
  }

  length(nodes: readonly TexNode[], position: number): number {
    const points = lengthToPoints(this.plain(nodes), this.fontSizePoints);
    if (points === null) {
      this.warn(`Could not read length "${this.plain(nodes).trim()}"`, position);
      return 0;
    }
    return points;
  }

  private containsBlackColor(nodes: readonly TexNode[]): boolean {
    for (const node of nodes) {
      if (node.t === 'cmd' && node.name === 'color' && this.plain(node.args[0] ?? []).trim() === 'black') {
        return true;
      }
      if (node.t === 'group' && this.containsBlackColor(node.children)) {
        return true;
      }
      if (node.t === 'cmd' && node.args.some((argument) => this.containsBlackColor(argument))) {
        return true;
      }
    }
    return false;
  }

  private math(source: string, position: number): Inline[] {
    const result: Inline[] = [];
    let index = 0;
    const text = source.trim();
    while (index < text.length) {
      const character = text[index]!;
      if (character === '\\') {
        let name = '';
        index += 1;
        while (isLetter(text[index])) {
          name += text[index];
          index += 1;
        }
        if (name === '') {
          name = text[index] ?? '';
          index += 1;
        }
        const symbol = MATH_SYMBOLS[name];
        if (symbol === undefined) {
          this.warn(`Unsupported math command \\${name}`, position);
        } else {
          result.push({ kind: 'text', text: symbol });
        }
      } else if (character === '^' || character === '_') {
        index += 1;
        let argument = '';
        if (text[index] === '{') {
          const end = text.indexOf('}', index);
          argument = text.slice(index + 1, end === -1 ? text.length : end);
          index = end === -1 ? text.length : end + 1;
        } else {
          argument = text[index] ?? '';
          index += 1;
        }
        result.push({ kind: character === '^' ? 'sup' : 'sub', children: this.math(argument, position) });
      } else if (character === '{' || character === '}') {
        index += 1;
      } else {
        // Letters in math are italic in TeX; digits and punctuation are upright.
        const run = /^[A-Za-z]+/.exec(text.slice(index));
        if (run) {
          result.push({ kind: 'italic', children: [{ kind: 'text', text: run[0] }] });
          index += run[0].length;
        } else {
          result.push({ kind: 'text', text: character });
          index += 1;
        }
      }
    }
    return result;
  }

  inlines(nodes: readonly TexNode[]): Inline[] {
    const result: Inline[] = [];
    for (const node of nodes) {
      switch (node.t) {
        case 'text':
          result.push({ kind: 'text', text: node.v });
          break;
        case 'group':
          result.push(...this.inlines(node.children));
          break;
        case 'math':
          result.push(...this.math(node.v, node.pos));
          break;
        case 'par':
          // Paragraph breaks are handled by block parsing; inside inline content they are just a space.
          result.push({ kind: 'text', text: ' ' });
          break;
        case 'env':
          this.warn(`Environment ${node.name} is not supported here`, node.pos);
          result.push(...this.inlines(node.children));
          break;
        case 'cmd':
          result.push(...this.command(node));
          break;
      }
    }
    return result;
  }

  private command(node: Extract<TexNode, { t: 'cmd' }>): Inline[] {
    const [first, second] = node.args;

    switch (node.name) {
      case 'textbf':
        return [{ kind: 'bold', children: this.inlines(first ?? []) }];
      case 'textit':
      case 'emph':
        return [{ kind: 'italic', children: this.inlines(first ?? []) }];
      case 'underline':
        return [{ kind: 'underline', children: this.inlines(first ?? []) }];
      case 'textsuperscript':
        return [{ kind: 'sup', children: this.inlines(first ?? []) }];
      case 'textsubscript':
        return [{ kind: 'sub', children: this.inlines(first ?? []) }];
      case 'mbox':
        return [{ kind: 'nowrap', children: this.inlines(first ?? []) }];
      case 'href':
      case 'hrefWithoutArrow':
        return [{
          kind: 'link',
          href: this.rawUrl(first ?? []),
          arrow: node.name === 'href',
          black: this.containsBlackColor(second ?? []),
          children: this.inlines(second ?? [])
        }];
      case 'url': {
        const href = this.rawUrl(first ?? []);
        return [{ kind: 'link', href, arrow: false, black: false, children: [{ kind: 'text', text: href }] }];
      }
      case '\\':
      case 'newline':
      case 'linebreak':
        return [{ kind: 'break' }];
      case 'hspace':
      case 'kern': {
        const points = node.name === 'kern' ? node.dim ?? 0 : this.length(first ?? [], node.pos);
        return points === 0 ? [] : [{ kind: 'space', points }];
      }
      case 'textcolor':
        return this.inlines(second ?? []);
      case 'AND':
        return [];
      default:
        break;
    }

    if (node.name in ICON_COMMANDS) {
      return [{ kind: 'icon', name: ICON_COMMANDS[node.name]! }];
    }
    if (node.name in SYMBOL_COMMANDS) {
      return [{ kind: 'text', text: SYMBOL_COMMANDS[node.name]! }];
    }
    if (IGNORED_SWITCHES.has(node.name) || IGNORED_DEFINITIONS.has(node.name) || node.name === 'vspace') {
      return [];
    }

    this.warn(`Unsupported command \\${node.name}`, node.pos);
    return node.args.flatMap((argument) => this.inlines(argument));
  }
}

// ---------------------------------------------------------------------------------------------
// Inline helpers
// ---------------------------------------------------------------------------------------------

function isBlankText(inline: Inline): boolean {
  return inline.kind === 'text' && inline.text.trim() === '';
}

/** Merges neighbouring text, drops leading and trailing spaces and breaks. */
export function tidyInlines(inlines: Inline[]): Inline[] {
  const merged: Inline[] = [];
  for (const inline of inlines) {
    const previous = merged[merged.length - 1];
    if (inline.kind === 'text' && previous?.kind === 'text') {
      merged[merged.length - 1] = { kind: 'text', text: previous.text + inline.text };
    } else if (inline.kind === 'text' && inline.text === '') {
      continue;
    } else {
      merged.push(inline);
    }
  }

  while (merged.length > 0 && (isBlankText(merged[0]!) || merged[0]!.kind === 'break')) {
    merged.shift();
  }
  while (merged.length > 0 && (isBlankText(merged[merged.length - 1]!) || merged[merged.length - 1]!.kind === 'break')) {
    merged.pop();
  }

  const first = merged[0];
  if (first?.kind === 'text') {
    merged[0] = { kind: 'text', text: first.text.replace(/^ +/, '') };
  }
  const last = merged[merged.length - 1];
  if (last?.kind === 'text') {
    merged[merged.length - 1] = { kind: 'text', text: last.text.replace(/ +$/, '') };
  }

  // Tidy nested content too.
  return merged.map((inline) => {
    if ('children' in inline) {
      return { ...inline, children: tidyInlines(inline.children) } as Inline;
    }
    return inline;
  });
}

export function inlineText(inlines: readonly Inline[]): string {
  let result = '';
  for (const inline of inlines) {
    if (inline.kind === 'text') {
      result += inline.text;
    } else if (inline.kind === 'break') {
      result += ' ';
    } else if ('children' in inline) {
      result += inlineText(inline.children);
    }
  }
  return result;
}

function findInline<K extends Inline['kind']>(inlines: readonly Inline[], kind: K): Extract<Inline, { kind: K }> | null {
  for (const inline of inlines) {
    if (inline.kind === kind) {
      return inline as Extract<Inline, { kind: K }>;
    }
    if ('children' in inline) {
      const found = findInline(inline.children, kind);
      if (found) {
        return found;
      }
    }
  }
  return null;
}

// ---------------------------------------------------------------------------------------------
// Preamble
// ---------------------------------------------------------------------------------------------

interface ListStyle {
  leftMarginPoints: number;
  topsepPoints: number;
  parsepPoints: number;
}

interface Preamble {
  page: PageSettings;
  layout: ResumeLayout;
  primaryColor: string;
  title: string | null;
  author: string | null;
  listStyles: Map<string, ListStyle>;
  /** Source of the footer text, with the page numbers filled in. */
  footerSource: string | null;
}

/**
 * The template replaces the page number of the `plain` style with its own text and selects that style.
 * The web page is one continuous sheet, so the page number and the page count are both 1.
 */
function footerSource(preamble: string): string | null {
  const selected = [...preamble.matchAll(/\\pagestyle\s*\{(\w+)\}/g)].at(-1)?.[1];
  if (selected === undefined) {
    return null;
  }
  const patch = new RegExp(`\\\\patchcmd\\s*\\{\\\\ps@${selected}\\}\\s*\\{\\\\thepage\\}`).exec(preamble);
  if (!patch) {
    return null;
  }
  const reader = new TreeParser(preamble, [], []);
  reader.pos = patch.index + patch[0].length;
  try {
    return reader
      .readRawGroup()
      .replace(/\\thepage(?:\s*\{\})?/g, '1')
      .replace(/\\pageref\*?\s*\{LastPage\}/g, '1')
      .trim();
  } catch {
    return null;
  }
}

/** Line pitch of the standard article class for each font size option, in TeX points. */
const BASELINE_SKIP_POINTS: Readonly<Record<number, number>> = { 10: 12, 11: 13.6, 12: 14.5 };

const PAPERS: Readonly<Record<string, { widthCm: number; heightCm: number }>> = {
  letterpaper: { widthCm: 21.59, heightCm: 27.94 },
  a4paper: { widthCm: 21, heightCm: 29.7 },
  legalpaper: { widthCm: 21.59, heightCm: 35.56 }
};

function optionValue(options: string, key: string): string | null {
  const match = new RegExp(`(?:^|[,\\s])${key}\\s*=\\s*(\\{[^}]*\\}|[^,\\]]+)`).exec(options);
  if (!match) {
    return null;
  }
  return match[1]!.replace(/^\{|\}$/g, '').trim();
}

function toCm(value: string | null, fallbackCm: number): number {
  if (value === null) {
    return fallbackCm;
  }
  const points = lengthToPoints(value);
  return points === null ? fallbackCm : pointsToCm(points);
}

function parsePreamble(preamble: string, warnings: string[]): Preamble {
  const documentClass = /\\documentclass\s*(?:\[([^\]]*)\])?\s*\{([^}]*)\}/.exec(preamble);
  const classOptions = documentClass?.[1] ?? '';
  const fontSizePoints = Number(/(\d+(?:\.\d+)?)\s*pt/.exec(classOptions)?.[1] ?? 10);
  const paperKey = Object.keys(PAPERS).find((key) => classOptions.includes(key)) ?? 'letterpaper';
  const paper = PAPERS[paperKey]!;

  const geometry = /\\usepackage\s*\[([\s\S]*?)\]\s*\{geometry\}/.exec(preamble)?.[1] ?? '';
  const margins = {
    marginTopCm: toCm(optionValue(geometry, 'top'), 2.5),
    marginBottomCm: toCm(optionValue(geometry, 'bottom'), 2.5),
    marginLeftCm: toCm(optionValue(geometry, 'left'), 2.5),
    marginRightCm: toCm(optionValue(geometry, 'right'), 2.5)
  };

  let primaryColor = '#004f90';
  const color = /\\definecolor\s*\{primaryColor\}\s*\{RGB\}\s*\{\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\}/.exec(preamble);
  if (color) {
    primaryColor = `#${[color[1], color[2], color[3]].map((part) => Number(part).toString(16).padStart(2, '0')).join('')}`;
  } else {
    warnings.push('No \\definecolor{primaryColor}{RGB}{r, g, b} found; using the default link colour');
  }

  const hyperref = /\\usepackage\s*\[([\s\S]*?)\]\s*\{hyperref\}/.exec(preamble)?.[1] ?? '';

  const sectionSpacing = /\\titlespacing\s*\{\\section\}\s*\{([^}]*)\}\s*\{([^}]*)\}\s*\{([^}]*)\}/.exec(preamble);
  const spacing = (index: number, fallbackPoints: number): number => {
    const value = sectionSpacing?.[index];
    return (value === undefined ? null : lengthToPoints(value, fontSizePoints)) ?? fallbackPoints;
  };
  const rightColumn = /\\newenvironment\s*\{twocolentry\}[\s\S]*?\\setcolumnwidth\s*\{\\fill\s*,\s*([^}]*)\}/.exec(preamble)?.[1];
  const layout: ResumeLayout = {
    rightColumnPoints: (rightColumn === undefined ? null : lengthToPoints(rightColumn, fontSizePoints)) ?? lengthToPoints('4.5 cm')!,
    sectionLeftPoints: spacing(1, 0),
    sectionBeforePoints: spacing(2, 12),
    sectionAfterPoints: spacing(3, 6),
    baselineSkipPoints: BASELINE_SKIP_POINTS[fontSizePoints] ?? fontSizePoints * 1.2
  };

  const listStyles = new Map<string, ListStyle>();
  const environmentPattern = /\\newenvironment\s*\{(\w+)\}/g;
  for (let match = environmentPattern.exec(preamble); match !== null; match = environmentPattern.exec(preamble)) {
    const reader = new TreeParser(preamble, [], []);
    reader.pos = match.index + match[0].length;
    let begin = '';
    try {
      begin = reader.readRawGroup();
    } catch {
      continue;
    }
    if (!/\\begin\s*\{itemize\}/.test(begin)) {
      continue;
    }
    const length = (key: string, fallback: number): number => {
      const value = optionValue(begin, key);
      return (value === null ? null : lengthToPoints(value, fontSizePoints)) ?? fallback;
    };
    listStyles.set(match[1]!, {
      leftMarginPoints: length('leftmargin', 18),
      topsepPoints: length('topsep', 3),
      parsepPoints: length('parsep', 3)
    });
  }

  return {
    page: { ...paper, ...margins, footSkipCm: toCm(optionValue(geometry, 'footskip'), 1.05), fontSizePoints },
    layout,
    primaryColor,
    title: optionValue(hyperref, 'pdftitle'),
    author: optionValue(hyperref, 'pdfauthor'),
    listStyles,
    footerSource: footerSource(preamble)
  };
}

// ---------------------------------------------------------------------------------------------
// Document
// ---------------------------------------------------------------------------------------------

/** Parses the whole `.tex` source. Throws `ResumeParseError` if the structure is broken. */
export function parseResume(source: string): ResumeDocument {
  const stripped = stripComments(source);
  const beginAt = stripped.text.indexOf('\\begin{document}');
  const endAt = stripped.text.lastIndexOf('\\end{document}');
  if (beginAt === -1 || endAt === -1 || endAt < beginAt) {
    throw new ResumeParseError('The file must contain \\begin{document} ... \\end{document}');
  }

  const warnings: string[] = [];
  const preamble = parsePreamble(stripped.text.slice(0, beginAt), warnings);

  const bodyStart = beginAt + '\\begin{document}'.length;
  const body = stripped.text.slice(bodyStart, endAt);
  const bodyLines = stripped.lineOf.slice(bodyStart, endAt);
  const nodes = new TreeParser(body, bodyLines, warnings).parseNodes({ kind: 'eof' });
  const interpreter = new Interpreter(bodyLines, warnings, preamble.page.fontSizePoints);

  const sections: ResumeSection[] = [];
  let header: ResumeHeader | null = null;
  let pendingSpace = 0;

  for (const node of nodes) {
    if (node.t === 'env' && node.name === 'header') {
      header = parseHeader(node, interpreter);
      pendingSpace = 0;
    } else if (node.t === 'cmd' && node.name === 'section') {
      sections.push({ title: inlineText(tidyInlines(interpreter.inlines(node.args[0] ?? []))).trim(), entries: [] });
      pendingSpace = 0;
    } else if (node.t === 'cmd' && node.name === 'vspace') {
      pendingSpace += interpreter.length(node.args[0] ?? [], node.pos);
    } else if (node.t === 'env' && (node.name === 'onecolentry' || node.name === 'twocolentry')) {
      const section = sections[sections.length - 1];
      if (!section) {
        warnings.push(`An entry appears before any \\section (line ${bodyLines[Math.min(node.pos, bodyLines.length - 1)] ?? 1})`);
        continue;
      }
      section.entries.push(parseEntry(node, interpreter, preamble, Math.max(0, pendingSpace)));
      pendingSpace = 0;
    } else if (node.t === 'text' && node.v.trim() === '') {
      continue;
    } else if (node.t === 'par') {
      continue;
    } else if (node.t === 'cmd' && (IGNORED_DEFINITIONS.has(node.name) || IGNORED_SWITCHES.has(node.name))) {
      continue;
    } else {
      const line = bodyLines[Math.min(node.pos, bodyLines.length - 1)] ?? 1;
      warnings.push(`Top-level content was not recognised and is not shown: ${describeNode(node)} (line ${line})`);
    }
  }

  return {
    title: preamble.title,
    author: preamble.author,
    page: preamble.page,
    layout: preamble.layout,
    primaryColor: preamble.primaryColor,
    header,
    sections,
    footer: preamble.footerSource === null ? null : parseFragment(preamble.footerSource, warnings, preamble.page.fontSizePoints),
    warnings
  };
}

/** Parses a short piece of inline LaTeX taken from the preamble. */
function parseFragment(source: string, warnings: string[], fontSizePoints: number): Inline[] {
  const nodes = new TreeParser(source, [], warnings).parseNodes({ kind: 'eof' });
  return tidyInlines(new Interpreter([], warnings, fontSizePoints).inlines(nodes));
}

function describeNode(node: TexNode): string {
  switch (node.t) {
    case 'cmd':
      return `\\${node.name}`;
    case 'env':
      return `\\begin{${node.name}}`;
    case 'text':
      return `"${node.v.trim().slice(0, 30)}"`;
    default:
      return node.t;
  }
}

function parseHeader(env: Extract<TexNode, { t: 'env' }>, interpreter: Interpreter): ResumeHeader {
  let name = '';
  let nameSizePoints = 24;
  let nameGapPoints = 0;
  const items: HeaderItem[] = [];

  // Split the contents into runs separated by \AND.
  const runs: TexNode[][] = [[]];
  for (const node of env.children) {
    if (node.t === 'cmd' && node.name === 'AND') {
      runs.push([]);
    } else {
      runs[runs.length - 1]!.push(node);
    }
  }

  runs.forEach((run, index) => {
    if (index === 0) {
      // The first run holds the name (a bold, sized group) and then the first contact item.
      const nameNode = run.find((node): node is Extract<TexNode, { t: 'cmd' }> => node.t === 'cmd' && node.name === 'textbf');
      if (nameNode) {
        const sized = (nameNode.args[0] ?? []).find((child): child is Extract<TexNode, { t: 'cmd' }> => child.t === 'cmd' && child.name === 'fontsize');
        if (sized) {
          nameSizePoints = interpreter.length(sized.args[0] ?? [], sized.pos);
        }
        name = inlineText(tidyInlines(interpreter.inlines(nameNode.args[0] ?? []))).trim();
        run = run.slice(run.indexOf(nameNode) + 1);
        for (const node of run) {
          if (node.t === 'cmd' && node.name === 'vspace') {
            nameGapPoints += interpreter.length(node.args[0] ?? [], node.pos);
          }
        }
      }
    }

    const item = headerItem(run, interpreter);
    if (item) {
      items.push(item);
    }
  });

  return { name, nameSizePoints, nameGapPoints, items };
}

function headerItem(run: TexNode[], interpreter: Interpreter): HeaderItem | null {
  // \kern before the content is the gap before; \kern after it is the gap after.
  let gapBefore = 0;
  let gapAfter = 0;
  const content: TexNode[] = [];
  for (const node of run) {
    if (node.t === 'cmd' && node.name === 'kern') {
      if (content.length === 0) {
        gapBefore += node.dim ?? 0;
      } else {
        gapAfter += node.dim ?? 0;
      }
    } else if (node.t === 'cmd' && node.name === 'vspace') {
      continue;
    } else if (node.t === 'par' || (node.t === 'text' && node.v.trim() === '')) {
      continue;
    } else {
      content.push(node);
    }
  }
  if (content.length === 0) {
    return null;
  }

  const inlines = tidyInlines(interpreter.inlines(content));
  const link = findInline(inlines, 'link');
  const icon = findInline(inlines, 'icon');
  const label = inlineText(inlines).trim();
  if (label === '') {
    return null;
  }
  const iconGapPoints = icon ? findInline(inlines, 'space')?.points ?? 0 : 0;
  return { icon: icon?.name ?? null, href: link?.href ?? null, black: link?.black ?? false, label, gapBefore, gapAfter, iconGapPoints };
}

function parseEntry(
  env: Extract<TexNode, { t: 'env' }>,
  interpreter: Interpreter,
  preamble: Preamble,
  spaceBefore: number
): Entry {
  const parts: EntryPart[] = [];
  let pending: TexNode[] = [];

  const flushParagraph = (): void => {
    const inlines = tidyInlines(interpreter.inlines(pending));
    pending = [];
    if (inlines.length > 0) {
      parts.push({ kind: 'paragraph', inlines });
    }
  };

  for (const node of env.children) {
    if (node.t === 'par') {
      flushParagraph();
    } else if (node.t === 'env' && LIST_ENVIRONMENTS.has(node.name)) {
      flushParagraph();
      const style = preamble.listStyles.get(node.name) ?? { leftMarginPoints: 18, topsepPoints: 3, parsepPoints: 3 };
      const items: Inline[][] = [];
      let current: TexNode[] | null = null;
      const closeItem = (): void => {
        if (current) {
          items.push(tidyInlines(interpreter.inlines(current)));
        }
      };
      for (const child of node.children) {
        if (child.t === 'cmd' && child.name === 'item') {
          closeItem();
          current = [];
        } else if (current) {
          current.push(child);
        }
      }
      closeItem();
      parts.push({ kind: 'list', ...style, items });
    } else {
      pending.push(node);
    }
  }
  flushParagraph();

  const right = env.name === 'twocolentry' ? tidyInlines(interpreter.inlines(env.args[0] ?? [])) : null;
  return { spaceBefore, right, parts };
}
