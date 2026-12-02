/**
 * Draws a parsed resume as a page. Every length is written in TeX points through the `--tex-pt` variable,
 * which `resume.css` sets, so the whole sheet scales as one piece on narrow screens.
 */
import { ICONS } from './icons.ts';
import type { IconName } from './icons.ts';
import { cmToPoints } from './latex.ts';
import type { Entry, EntryPart, Inline, ResumeDocument, ResumeHeader, ResumeSection } from './latex.ts';

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';
/** The FontAwesome path data is drawn on a 512-unit-high em square. */
const ICON_EM_UNITS = 512;
const SAFE_LINK = /^(https?:|mailto:|tel:)/i;

function points(value: number): string {
  return `calc(var(--tex-pt) * ${Number(value.toFixed(3))})`;
}

function element<K extends keyof HTMLElementTagNameMap>(tagName: K, className?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tagName);
  if (className) {
    node.className = className;
  }
  return node;
}

function icon(name: IconName, className: string): SVGSVGElement {
  const shape = ICONS[name];
  const svg = document.createElementNS(SVG_NAMESPACE, 'svg');
  svg.setAttribute('viewBox', `0 0 ${shape.width} ${shape.height}`);
  svg.setAttribute('class', className);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.style.width = `${shape.width / ICON_EM_UNITS}em`;
  const path = document.createElementNS(SVG_NAMESPACE, 'path');
  path.setAttribute('d', shape.path);
  svg.append(path);
  return svg;
}

function space(widthPoints: number): HTMLSpanElement {
  const node = element('span', 'resume-space');
  node.style.width = points(widthPoints);
  return node;
}

/** A link to a web page, address or phone number. Any other scheme is drawn as plain text. */
function link(href: string, black: boolean): HTMLElement {
  if (!SAFE_LINK.test(href)) {
    return element('span');
  }
  const anchor = element('a', black ? 'resume-link resume-link--black' : 'resume-link');
  anchor.href = href;
  if (/^https?:/i.test(href)) {
    anchor.target = '_blank';
    anchor.rel = 'noreferrer';
  }
  return anchor;
}

/** Draws text, setting each `$\sim$` in its own box because it comes from a math font, as it does in TeX. */
function text(value: string): Node {
  const pieces = value.split('∼');
  if (pieces.length === 1) {
    return document.createTextNode(value);
  }
  const fragment = document.createDocumentFragment();
  pieces.forEach((piece, index) => {
    if (index > 0) {
      const symbol = element('span', 'resume-math');
      symbol.textContent = '∼';
      fragment.append(symbol);
    }
    fragment.append(piece);
  });
  return fragment;
}

function inline(node: Inline): Node {
  const wrap = (target: HTMLElement, children: Inline[]): HTMLElement => {
    target.append(...children.map(inline));
    return target;
  };

  switch (node.kind) {
    case 'text':
      return text(node.text);
    case 'bold':
      return wrap(element('strong'), node.children);
    case 'italic':
      return wrap(element('em'), node.children);
    case 'underline':
      return wrap(element('u'), node.children);
    case 'sup':
      return wrap(element('sup'), node.children);
    case 'sub':
      return wrap(element('sub'), node.children);
    case 'nowrap':
      return wrap(element('span', 'resume-nowrap'), node.children);
    case 'link': {
      const anchor = wrap(link(node.href, node.black), node.children);
      if (node.arrow) {
        anchor.append(' ', icon('external-link', 'resume-icon resume-icon--arrow'));
      }
      return anchor;
    }
    case 'icon':
      return icon(node.name, 'resume-icon');
    case 'space':
      return space(node.points);
    case 'break':
      return element('br');
  }
}

function header(data: ResumeHeader): HTMLElement {
  const root = element('header', 'resume-header');

  const name = element('h1', 'resume-name');
  name.textContent = data.name;
  name.style.fontSize = points(data.nameSizePoints);
  name.style.lineHeight = points(data.nameSizePoints);

  const contacts = element('p', 'resume-contacts');
  contacts.style.setProperty('--name-gap', points(data.nameGapPoints));
  for (const item of data.items) {
    const box = element('span', 'resume-contact');
    box.style.marginLeft = points(item.gapBefore);
    box.style.marginRight = points(item.gapAfter);

    const target = item.href === null ? box : link(item.href, item.black);
    if (item.icon) {
      target.append(icon(item.icon, 'resume-icon resume-icon--contact'), space(item.iconGapPoints));
    }
    target.append(item.label);
    if (target !== box) {
      box.append(target);
    }
    contacts.append(box);
  }

  root.append(name, contacts);
  return root;
}

function part(data: EntryPart, index: number): HTMLElement {
  if (data.kind === 'paragraph') {
    const paragraph = element('p');
    paragraph.append(...data.inlines.map(inline));
    return paragraph;
  }

  const list = element('ul', 'resume-list');
  list.style.paddingLeft = points(data.leftMarginPoints);
  list.style.setProperty('--item-gap', points(data.parsepPoints));
  // LaTeX adds no `\topsep` around a list that opens an entry, because it starts inside the entry's own item.
  if (index > 0) {
    list.style.marginBlock = points(data.topsepPoints);
  }
  for (const item of data.items) {
    const row = element('li');
    row.append(...item.map(inline));
    list.append(row);
  }
  return list;
}

function entry(data: Entry): HTMLElement {
  const root = element('div', data.right ? 'resume-entry resume-entry--two' : 'resume-entry');
  if (data.spaceBefore !== 0) {
    root.style.marginTop = points(data.spaceBefore);
  }

  const main = element('div', 'resume-entry-main');
  main.append(...data.parts.map(part));
  root.append(main);

  if (data.right) {
    const side = element('div', 'resume-entry-side');
    side.append(...data.right.map(inline));
    root.append(side);
  }
  return root;
}

function section(data: ResumeSection): HTMLElement {
  const root = element('section', 'resume-section');
  const title = element('h2', 'resume-section-title');
  title.textContent = data.title;
  root.append(title, ...data.entries.map(entry));
  return root;
}

function footer(data: Inline[]): HTMLElement {
  const root = element('footer', 'resume-page-footer');
  root.append(...data.map(inline));
  return root;
}

/** Fills `sheet` with the resume, replacing anything already in it. */
export function renderResume(sheet: HTMLElement, resume: ResumeDocument): void {
  const { page, layout } = resume;
  const variables: Readonly<Record<string, string>> = {
    '--page-width': String(Number(cmToPoints(page.widthCm).toFixed(3))),
    '--page-height': String(Number(cmToPoints(page.heightCm).toFixed(3))),
    '--margin-top': String(Number(cmToPoints(page.marginTopCm).toFixed(3))),
    '--margin-right': String(Number(cmToPoints(page.marginRightCm).toFixed(3))),
    '--margin-bottom': String(Number(cmToPoints(page.marginBottomCm).toFixed(3))),
    '--margin-left': String(Number(cmToPoints(page.marginLeftCm).toFixed(3))),
    '--foot-skip': String(Number(cmToPoints(page.footSkipCm).toFixed(3))),
    '--font-size': String(page.fontSizePoints),
    '--baseline': String(layout.baselineSkipPoints),
    '--right-column': String(Number(layout.rightColumnPoints.toFixed(3))),
    '--section-left': String(Number(layout.sectionLeftPoints.toFixed(3))),
    '--section-before': String(Number(layout.sectionBeforePoints.toFixed(3))),
    '--section-after': String(Number(layout.sectionAfterPoints.toFixed(3))),
    '--primary': resume.primaryColor
  };
  for (const [name, value] of Object.entries(variables)) {
    sheet.style.setProperty(name, value);
  }

  sheet.replaceChildren(
    ...(resume.header ? [header(resume.header)] : []),
    ...resume.sections.map(section),
    ...(resume.footer ? [footer(resume.footer)] : [])
  );
}
