import jsPDF from 'jspdf';

import { sohneBuch } from '@/assets/fonts/sohneBuch';
import { sohneMonoBuch } from '@/assets/fonts/sohneMonoBuch';
import { sohneSchmalBuch } from '@/assets/fonts/sohneSchmalBuch';
import { closingJpeg, coverJpeg } from '@/assets/images/pdf/covers';
import { logoDarkPng, logoLightPng } from '@/assets/images/pdf/logo';
import * as paintings from '@/assets/images/pdf/paintings';
import {
  BRAND_ADDRESS,
  BRAND_INSTAGRAM_USERNAME,
  BRAND_WEBSITE,
  CONTACT_EMAIL,
  PHONE_NUMBER,
  TODAY_FULL_DATE,
} from '@/lib/constants';

import { createSectionWithBulletPoints } from './createSectionWithBulletPoints';
import { DocType } from './types';

/* -------------------------------------------------------------------------- */
/* Tokens                                                                     */
/* -------------------------------------------------------------------------- */

/** Brand colours and the semantic tones for each surface (DESIGN_SYSTEM.md). */
export const PALETTE = {
  ink: '#0B0A08',
  ivory: '#EFE7D6',
  sand: '#C4A87A',
  gold: '#D9BF8F',
  bronze: '#786232',
  plum: '#2B1012',
  white: '#FFFFFF',
  /** Tones on white or ivory paper. */
  paper: {
    foreground: '#0B0A08',
    muted: '#4E4636',
    brand: '#6B5527',
    border: '#CFC4AB',
  },
  /** Tones on ink or over a darkened painting. */
  onInk: {
    foreground: '#EFE7D6',
    muted: '#B9AE98',
    brand: '#D9BF8F',
    border: '#4A4234',
  },
} as const;

const SOHNE_SCHMAL = 'SohneSchmal';
const SOHNE = 'Sohne';
const SOHNE_MONO = 'SohneMono';

type FontRole = {
  family: string;
  style: 'normal' | 'bold';
  /**
   * Outline added around the glyphs, in em. Stands in for a bold cut the
   * licence does not include: the letters stay Söhne, only heavier.
   */
  stroke?: number;
};

/**
 * The only place that names font families. The brand fonts are OpenType/CFF
 * and jsPDF embeds TrueType only, so `src/assets/fonts/sohne*.ts` hold
 * Latin-subset TrueType conversions made by `scripts/build-pdf-font.py`.
 */
export const FONT = {
  display: { family: SOHNE_SCHMAL, style: 'normal' },
  text: { family: SOHNE, style: 'normal' },
  // The licence has no bold cut of Söhne: emphasis is Söhne Buch thickened.
  strong: { family: SOHNE, style: 'normal', stroke: 0.028 },
  label: { family: SOHNE_MONO, style: 'normal' },
} as const satisfies Record<string, FontRole>;

const MM_PER_PT = 0.3528;

export type TextStyle = {
  font: FontRole;
  /** Size in points. */
  size: number;
  /** Distance between baselines in millimetres. */
  leading: number;
  /** Letter-spacing in em. */
  tracking: number;
  uppercase: boolean;
};

function textStyle(
  font: FontRole,
  size: number,
  lineHeight: number,
  tracking = 0,
  uppercase = false,
): TextStyle {
  return {
    font,
    size,
    leading: size * MM_PER_PT * lineHeight,
    tracking,
    uppercase,
  };
}

/** The type scale. Sizes outside this list are not used. */
export const TYPE = {
  coverTitle: textStyle(FONT.display, 68, 0.9, 0, true),
  title: textStyle(FONT.display, 42, 0.92, 0, true),
  subtitle: textStyle(FONT.display, 18, 1.05, 0, true),
  figure: textStyle(FONT.display, 40, 1),
  lead: textStyle(FONT.text, 11, 1.5),
  body: textStyle(FONT.text, 9.5, 1.55),
  strong: textStyle(FONT.strong, 9.5, 1.55),
  label: textStyle(FONT.label, 6.5, 1.45, 0.125, true),
} as const;

/** A4 in millimetres. */
export const PAGE = { width: 210, height: 297 } as const;

/** 12 columns, 4 mm gutters, 18 mm side margins. */
export const GRID = { margin: 18, columns: 12, gutter: 4 } as const;

const COLUMN_WIDTH =
  (PAGE.width - GRID.margin * 2 - GRID.gutter * (GRID.columns - 1)) /
  GRID.columns;

/** Left edge of a column (1-based). */
export function colX(column: number) {
  return GRID.margin + (column - 1) * (COLUMN_WIDTH + GRID.gutter);
}

/** Width of a block that spans `columns` columns. */
export function spanW(columns: number) {
  return columns * COLUMN_WIDTH + (columns - 1) * GRID.gutter;
}

/** Text area of a body page (between the running header and footer). */
export const CONTENT = {
  left: colX(1),
  right: PAGE.width - GRID.margin,
  width: spanW(12),
  top: 32,
  bottom: 270,
} as const;

/** Columns 1–3: labels and figures. */
export const RAIL = { x: colX(1), width: spanW(3) } as const;
/** Columns 4–12: running text. */
export const BODY = { x: colX(4), width: spanW(9) } as const;

const HEADER_RULE_Y = 21;
const FOOTER_RULE_Y = 280;
const LOGO_RATIO = 209.149 / 880;

/** Height of the ink band that opens a chapter with a painting. */
const OPENER_HEIGHT = ((PAGE.width - colX(7)) * 1232) / 928;

const PAINTINGS = {
  motivation: paintings.motivationJpeg,
  expression: paintings.expressionJpeg,
  impression: paintings.impressionJpeg,
  birthday: paintings.birthdayJpeg,
  hiddenTalent: paintings.hiddenTalentJpeg,
  conjugalVibration: paintings.conjugalVibrationJpeg,
  hiddenTendencies: paintings.hiddenTendenciesJpeg,
  subconsciousResponse: paintings.subconsciousResponseJpeg,
  destiny: paintings.destinyJpeg,
  mission: paintings.missionJpeg,
  karmic: paintings.karmicJpeg,
  lifeCycles: paintings.lifeCyclesJpeg,
  decisiveMoments: paintings.decisiveMomentsJpeg,
  invertedTriangle: paintings.invertedTriangleJpeg,
  personalYears: paintings.personalYearsJpeg,
  guidance: paintings.guidanceJpeg,
  introduction: paintings.introductionJpeg,
} as const;

export type PaintingKey = keyof typeof PAINTINGS;

/* -------------------------------------------------------------------------- */
/* Document state                                                             */
/* -------------------------------------------------------------------------- */

/**
 * - `cover` / `closing`: full-bleed painting, no running header or footer.
 * - `opener`: chapter page that starts with an ink band; footer only.
 * - `ivory` / `body`: paper pages with header and footer.
 */
type PageKind = 'cover' | 'closing' | 'opener' | 'ivory' | 'body';

type DocumentState = {
  /** Top of the next block on the current page. */
  y: number;
  /** Number of chapter titles drawn so far. */
  chapter: number;
  pages: Map<number, PageKind>;
};

const STATE = new WeakMap<jsPDF, DocumentState>();

function getState(pdf: jsPDF) {
  let state = STATE.get(pdf);
  if (!state) {
    state = { y: CONTENT.top, chapter: 0, pages: new Map() };
    STATE.set(pdf, state);
  }
  return state;
}

function currentPage(pdf: jsPDF) {
  return pdf.getCurrentPageInfo().pageNumber;
}

export function getY(pdf: jsPDF) {
  return getState(pdf).y;
}

export function setY(pdf: jsPDF, y: number) {
  getState(pdf).y = y;
}

export function moveY(pdf: jsPDF, delta: number) {
  getState(pdf).y += delta;
}

/** Adds a page and puts the cursor at the top of its text area. */
export function addPage(pdf: jsPDF, kind: PageKind = 'body') {
  pdf.addPage();
  const state = getState(pdf);
  state.pages.set(currentPage(pdf), kind);
  state.y = CONTENT.top;

  if (kind === 'ivory') {
    pdf.setFillColor(PALETTE.ivory);
    pdf.rect(0, 0, PAGE.width, PAGE.height, 'F');
  }
  return pdf;
}

/** Breaks to a new body page when `height` does not fit on this one. */
export function ensureSpace(pdf: jsPDF, height: number) {
  if (getY(pdf) + height <= CONTENT.bottom) return false;
  addPage(pdf);
  return true;
}

/* -------------------------------------------------------------------------- */
/* Drawing primitives                                                         */
/* -------------------------------------------------------------------------- */

function prepare(text: string, style: TextStyle) {
  // NFC: some of the copy has decomposed accents, which the font cannot draw.
  const normalized = text.normalize('NFC');
  return style.uppercase ? normalized.toUpperCase() : normalized;
}

function charSpace(style: TextStyle) {
  return style.tracking * style.size * MM_PER_PT;
}

/** Outline width in millimetres for a font role at `size` points (0 = none). */
export function strokeWidth(font: FontRole, size: number) {
  return (font.stroke ?? 0) * size * MM_PER_PT;
}

function applyStyle(pdf: jsPDF, style: TextStyle) {
  pdf.setFont(style.font.family, style.font.style);
  pdf.setFontSize(style.size);
}

/** Returns a copy of `style` at another size, keeping its line-height ratio. */
export function resize(style: TextStyle, size: number): TextStyle {
  return { ...style, size, leading: (style.leading / style.size) * size };
}

export function textWidth(pdf: jsPDF, text: string, style: TextStyle) {
  const prepared = prepare(text, style);
  if (!prepared) return 0;
  applyStyle(pdf, style);
  return pdf.getTextWidth(prepared) + charSpace(style) * (prepared.length - 1);
}

/** Greedy word wrap that takes letter-spacing into account. */
export function wrapText(
  pdf: jsPDF,
  text: string,
  style: TextStyle,
  maxWidth: number,
) {
  const words = prepare(text, style).split(/\s+/).filter(Boolean);
  if (!words.length) return [];

  applyStyle(pdf, style);
  const spacing = charSpace(style);
  const spaceWidth = pdf.getTextWidth(' ') + spacing;

  const lines: string[] = [];
  let line = '';
  let lineWidth = 0;
  for (const word of words) {
    const wordWidth = pdf.getTextWidth(word) + spacing * word.length;
    if (line && lineWidth + spaceWidth + wordWidth - spacing > maxWidth) {
      lines.push(line);
      line = word;
      lineWidth = wordWidth;
    } else {
      line = line ? `${line} ${word}` : word;
      lineWidth += (lineWidth ? spaceWidth : 0) + wordWidth;
    }
  }
  lines.push(line);
  return lines;
}

/** Baseline that centres the capitals of a line whose box starts at `top`. */
function baselineOf(top: number, style: TextStyle) {
  return top + style.leading / 2 + style.size * MM_PER_PT * 0.36;
}

type DrawTextOptions = { align?: 'left' | 'right' };

/** Draws one line with its baseline at `y`. */
export function drawText(
  pdf: jsPDF,
  text: string,
  x: number,
  y: number,
  style: TextStyle,
  color: string,
  { align = 'left' }: DrawTextOptions = {},
) {
  const prepared = prepare(text, style);
  if (!prepared) return;
  applyStyle(pdf, style);
  pdf.setTextColor(color);
  const left = align === 'right' ? x - textWidth(pdf, text, style) : x;
  const stroke = strokeWidth(style.font, style.size);
  if (stroke) {
    pdf.setDrawColor(color);
    pdf.setLineWidth(stroke);
    pdf.setLineJoin('round');
  }
  pdf.text(prepared, left, y, {
    charSpace: charSpace(style),
    renderingMode: stroke ? 'fillThenStroke' : 'fill',
  });
}

/**
 * Draws wrapped lines in a box that starts at `top` (no page breaks).
 * Returns the bottom of the box.
 */
export function drawLines(
  pdf: jsPDF,
  lines: string[],
  x: number,
  top: number,
  style: TextStyle,
  color: string,
) {
  lines.forEach((line, index) => {
    drawText(
      pdf,
      line,
      x,
      baselineOf(top + index * style.leading, style),
      style,
      color,
    );
  });
  return top + lines.length * style.leading;
}

export function hairline(
  pdf: jsPDF,
  x1: number,
  x2: number,
  y: number,
  color: string = PALETTE.paper.border,
) {
  pdf.setDrawColor(color);
  pdf.setLineWidth(0.2);
  pdf.line(x1, y, x2, y);
}

const MACRON = { width: spanW(1), height: 1.4 } as const;

/** The short thick bar that sits above every title. */
export function macron(pdf: jsPDF, x: number, y: number) {
  pdf.setFillColor(PALETTE.sand);
  pdf.rect(x, y, MACRON.width, MACRON.height, 'F');
}

function addLogo(
  pdf: jsPDF,
  tone: 'light' | 'dark',
  x: number,
  y: number,
  width: number,
) {
  pdf.addImage(
    tone === 'light' ? logoLightPng : logoDarkPng,
    'PNG',
    x,
    y,
    width,
    width * LOGO_RATIO,
    `logo-${tone}`,
    'FAST',
  );
}

/** Numbers in labels take the degree sign: 1 → "01°". */
export function degree(value: number) {
  return `${String(value).padStart(2, '0')}°`;
}

/** "Telefone:" → "Telefone" (labels carry no punctuation). */
function withoutColon(text: string) {
  return text.replace(/\s*:\s*$/, '');
}

/* -------------------------------------------------------------------------- */
/* Text flow                                                                  */
/* -------------------------------------------------------------------------- */

type FlowTextOptions = {
  style?: TextStyle;
  color?: string;
  x?: number;
  width?: number;
  /** Space left after the text. */
  gapAfter?: number;
  /** Small label set in the rail, level with the first line. */
  railLabel?: string;
  /**
   * For a short lead-in line: number of lines of the following text that must
   * fit on the same page, so the line is never left alone at the bottom.
   */
  keepWithNext?: number;
};

/**
 * Sets running text from the cursor down, breaking pages as needed. A page
 * never ends with the first line of a paragraph or starts with its last one.
 */
export function flowText(
  pdf: jsPDF,
  text: string,
  {
    style = TYPE.body,
    color = PALETTE.paper.foreground,
    x = BODY.x,
    width = BODY.width,
    gapAfter = 4,
    railLabel,
    keepWithNext,
  }: FlowTextOptions = {},
) {
  const state = getState(pdf);
  const paragraphGap = style.leading * 0.45;

  if (keepWithNext) {
    const ownLines = wrapText(pdf, text, style, width).length;
    ensureSpace(
      pdf,
      ownLines * style.leading + gapAfter + keepWithNext * TYPE.body.leading,
    );
  }
  let pendingLabel = railLabel;
  let drewAnything = false;

  for (const paragraph of text.split('\n')) {
    const lines = wrapText(pdf, paragraph, style, width);
    if (!lines.length) continue;

    if (drewAnything) state.y += paragraphGap;

    let index = 0;
    while (index < lines.length) {
      const remaining = lines.length - index;
      const fits = Math.floor(
        (CONTENT.bottom - state.y + 0.01) / style.leading,
      );
      let take = Math.min(fits, remaining);
      if (take < remaining) {
        if (remaining - take === 1) take -= 1;
        if (index === 0 && take < 2) take = 0;
      }
      if (take <= 0) {
        addPage(pdf);
        continue;
      }

      if (pendingLabel) {
        drawLines(
          pdf,
          wrapText(pdf, pendingLabel, TYPE.label, RAIL.width),
          RAIL.x,
          state.y + (style.leading - TYPE.label.leading) / 2,
          TYPE.label,
          PALETTE.paper.brand,
        );
        pendingLabel = undefined;
      }

      state.y = drawLines(
        pdf,
        lines.slice(index, index + take),
        x,
        state.y,
        style,
        color,
      );
      drewAnything = true;
      index += take;
      if (index < lines.length) addPage(pdf);
    }
  }

  if (drewAnything) state.y += gapAfter;
  return pdf;
}

type FlowHeadingOptions = {
  /** Large figure set in the rail (the number the text is about). */
  railFigure?: string;
  /** Small label above the heading. */
  eyebrow?: string;
  /** Space left after the heading. */
  gapAfter?: number;
};

/**
 * Sub-section heading: a hairline across the grid, an optional figure in the
 * rail and the title in the text column. Always stays with the text after it.
 */
export function flowHeading(
  pdf: jsPDF,
  text: string,
  { railFigure, eyebrow, gapAfter }: FlowHeadingOptions = {},
) {
  const state = getState(pdf);
  const lines = wrapText(pdf, text, TYPE.subtitle, BODY.width);
  const eyebrowLines = eyebrow
    ? wrapText(pdf, eyebrow, TYPE.label, BODY.width)
    : [];

  const paddingTop = 5;
  const textHeight =
    eyebrowLines.length * TYPE.label.leading +
    (eyebrowLines.length ? 1.5 : 0) +
    lines.length * TYPE.subtitle.leading;
  // With a figure in the rail the gap is larger, so that a rail label on the
  // next line clears it.
  const height = paddingTop + textHeight + (gapAfter ?? (railFigure ? 7 : 5));

  // Keep the heading with at least three lines of what follows.
  const isAtTop = state.y <= CONTENT.top + 0.01;
  if (!isAtTop) {
    state.y += 4;
    ensureSpace(pdf, height + TYPE.body.leading * 3);
  }

  hairline(pdf, CONTENT.left, CONTENT.right, state.y);
  const top = state.y + paddingTop;

  if (railFigure) {
    drawText(
      pdf,
      railFigure,
      RAIL.x,
      baselineOf(top, TYPE.figure),
      TYPE.figure,
      PALETTE.paper.brand,
    );
  }

  let y = top;
  if (eyebrowLines.length) {
    y =
      drawLines(pdf, eyebrowLines, BODY.x, y, TYPE.label, PALETTE.paper.brand) +
      1.5;
  }
  drawLines(pdf, lines, BODY.x, y, TYPE.subtitle, PALETTE.paper.foreground);

  state.y += height;
  return pdf;
}

type FlowRowOptions = {
  /** Width of the label cell; the value starts on the next column line. */
  labelColumns?: number;
  valueStyle?: TextStyle;
};

/**
 * One row of a hairline table inside the text column: label on the left,
 * value on the right, rule above.
 */
export function flowRow(
  pdf: jsPDF,
  label: string,
  value: string,
  { labelColumns = 5, valueStyle = TYPE.strong }: FlowRowOptions = {},
) {
  const state = getState(pdf);
  const valueX = colX(4 + labelColumns);
  const labelLines = wrapText(pdf, label, TYPE.body, spanW(labelColumns));
  const valueLines = wrapText(pdf, value, valueStyle, CONTENT.right - valueX);
  const padding = 1.6;
  const height =
    Math.max(
      labelLines.length * TYPE.body.leading,
      valueLines.length * valueStyle.leading,
    ) +
    padding * 2;

  ensureSpace(pdf, height);
  hairline(pdf, BODY.x, CONTENT.right, state.y);
  drawLines(
    pdf,
    labelLines,
    BODY.x,
    state.y + padding,
    TYPE.body,
    PALETTE.paper.muted,
  );
  drawLines(
    pdf,
    valueLines,
    valueX,
    state.y + padding,
    valueStyle,
    PALETTE.paper.foreground,
  );
  state.y += height;
  return pdf;
}

/* -------------------------------------------------------------------------- */
/* Chapter titles                                                             */
/* -------------------------------------------------------------------------- */

/** Largest size (down to `minSize`) at which every word fits in `maxWidth`. */
function fitStyle(
  pdf: jsPDF,
  text: string,
  style: TextStyle,
  maxWidth: number,
  minSize: number,
) {
  let fitted = style;
  const words = text.split(/\s+/).filter(Boolean);
  while (
    fitted.size > minSize &&
    words.some((word) => textWidth(pdf, word, fitted) > maxWidth)
  ) {
    fitted = resize(fitted, fitted.size - 0.5);
  }
  return fitted;
}

type CreateTitleArgs = {
  pdf: jsPDF;
  title: string;
  /** Opens the chapter with this painting on an ink band. */
  painting?: PaintingKey;
};

/**
 * Starts a chapter on a new page: macron, chapter number label and title.
 * With a painting the top of the page is an ink band (title on columns 1–5,
 * painting bleeding off the page from column 7).
 */
export async function createTitle({ pdf, title, painting }: CreateTitleArgs) {
  const state = getState(pdf);
  state.chapter += 1;
  const label = degree(state.chapter);

  if (!painting) {
    addPage(pdf);
    const style = fitStyle(pdf, title, TYPE.title, CONTENT.width, 14);
    const lines = wrapText(pdf, title, style, CONTENT.width);

    macron(pdf, CONTENT.left, state.y);
    const labelTop = state.y + MACRON.height + 4;
    drawLines(
      pdf,
      [label],
      CONTENT.left,
      labelTop,
      TYPE.label,
      PALETTE.paper.brand,
    );
    const titleBottom = drawLines(
      pdf,
      lines,
      CONTENT.left,
      labelTop + TYPE.label.leading + 2,
      style,
      PALETTE.paper.foreground,
    );
    state.y = titleBottom + 8;
    return pdf;
  }

  addPage(pdf, 'opener');

  const paintingX = colX(7);
  pdf.setFillColor(PALETTE.ink);
  pdf.rect(0, 0, PAGE.width, OPENER_HEIGHT, 'F');
  pdf.addImage(
    PAINTINGS[painting],
    'JPEG',
    paintingX,
    0,
    PAGE.width - paintingX,
    OPENER_HEIGHT,
    `painting-${painting}`,
    'FAST',
  );
  addLogo(pdf, 'light', CONTENT.left, 14, spanW(3));

  const titleWidth = spanW(5);
  const style = fitStyle(pdf, title, TYPE.title, titleWidth, 14);
  const lines = wrapText(pdf, title, style, titleWidth);
  const titleTop = OPENER_HEIGHT - 14 - lines.length * style.leading;
  const labelTop = titleTop - 2 - TYPE.label.leading;

  macron(pdf, CONTENT.left, labelTop - 4 - MACRON.height);
  drawLines(
    pdf,
    [label],
    CONTENT.left,
    labelTop,
    TYPE.label,
    PALETTE.onInk.brand,
  );
  drawLines(
    pdf,
    lines,
    CONTENT.left,
    titleTop,
    style,
    PALETTE.onInk.foreground,
  );

  state.y = OPENER_HEIGHT + 12;
  return pdf;
}

/* -------------------------------------------------------------------------- */
/* Document                                                                   */
/* -------------------------------------------------------------------------- */

export async function getConfiguredPdf() {
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  pdf.addFileToVFS('SohneSchmal-Buch.ttf', sohneSchmalBuch);
  pdf.addFont('SohneSchmal-Buch.ttf', SOHNE_SCHMAL, 'normal');
  pdf.addFileToVFS('Sohne-Buch.ttf', sohneBuch);
  pdf.addFont('Sohne-Buch.ttf', SOHNE, 'normal');
  pdf.addFileToVFS('SohneMono-Buch.ttf', sohneMonoBuch);
  pdf.addFont('SohneMono-Buch.ttf', SOHNE_MONO, 'normal');

  // Makes jsPDF write the letter-spacing of every text run, so the tracking
  // of a label never leaks into the text drawn after it.
  pdf.setCharSpace(0);

  return pdf;
}

async function getBaseContent(locale: string) {
  const baseBase = (await import(`src/assets/documents/pt-br/base.json`))
    .default;
  return (
    ((await import(`src/assets/documents/${locale}/base.json`))
      .default as typeof baseBase) ?? baseBase
  );
}

type CoverDetails = {
  /** Needed to print the document title. */
  locale?: string;
  /** Printed under the title. */
  fullName?: string;
};

/**
 * Page 1: full-bleed painting (the ink gradient is baked into the image),
 * wordmark at the top, document title and customer name at the bottom.
 */
export async function createDocumentCover(
  pdf: jsPDF,
  type: DocType,
  { locale, fullName }: CoverDetails = {},
) {
  getState(pdf).pages.set(currentPage(pdf), 'cover');

  pdf.addImage(
    coverJpeg,
    'JPEG',
    0,
    0,
    PAGE.width,
    PAGE.height,
    'cover',
    'FAST',
  );
  addLogo(pdf, 'light', CONTENT.left, GRID.margin, spanW(5));

  // Built from the bottom margin up, so a long title or name grows upwards.
  let bottom = PAGE.height - GRID.margin;

  if (fullName) {
    const nameStyle = resize(TYPE.label, 9);
    const nameLines = wrapText(pdf, fullName, nameStyle, CONTENT.width);
    const nameTop = bottom - nameLines.length * nameStyle.leading;
    drawLines(pdf, nameLines, CONTENT.left, nameTop, nameStyle, PALETTE.white);
    bottom = nameTop - 5;
    hairline(pdf, CONTENT.left, CONTENT.right, bottom, PALETTE.onInk.muted);
    bottom -= 6;
  }

  if (locale) {
    const base = await getBaseContent(locale);
    const title: Record<DocType, string> = {
      fullMap: base.lifeMapTitle,
      birthDay: base.birthDayTitle,
    };
    const style = fitStyle(
      pdf,
      title[type],
      TYPE.coverTitle,
      CONTENT.width,
      20,
    );
    const lines = wrapText(pdf, title[type], style, CONTENT.width);
    const titleTop = bottom - lines.length * style.leading;
    drawLines(pdf, lines, CONTENT.left, titleTop, style, PALETTE.white);
    macron(pdf, CONTENT.left, titleTop - 5 - MACRON.height);
  }

  return pdf;
}

/**
 * Introduction: text on columns 1–5, the painting of the sage on columns
 * 7–12. The first paragraph is the lead.
 */
export async function createIntroductionPage(pdf: jsPDF, locale: string) {
  const baseIntroduction = (
    await import(`src/assets/documents/pt-br/introduction.json`)
  ).default;
  const introduction =
    ((await import(`src/assets/documents/${locale}/introduction.json`))
      .default as typeof baseIntroduction) ?? baseIntroduction;

  addPage(pdf);

  const top = 44;
  const paintingX = colX(7);
  const paintingWidth = spanW(6);
  pdf.addImage(
    PAINTINGS.introduction,
    'JPEG',
    paintingX,
    top,
    paintingWidth,
    (paintingWidth * 1232) / 928,
    'painting-introduction',
    'FAST',
  );

  macron(pdf, CONTENT.left, top);
  setY(pdf, top + MACRON.height + 7);

  const [lead, ...rest] = introduction.data
    .split('\n')
    .filter((paragraph) => paragraph.trim());

  flowText(pdf, lead ?? '', {
    style: TYPE.lead,
    x: CONTENT.left,
    width: spanW(5),
    gapAfter: 6,
  });
  flowText(pdf, rest.join('\n'), {
    color: PALETTE.paper.muted,
    x: CONTENT.left,
    width: spanW(5),
  });

  return pdf;
}

type CreateMainPageArgs = {
  pdf: jsPDF;
  fullName: string;
  birthday: Date;
  locale: string;
};

/** Ivory page with the customer's name, birth date and the document credits. */
export async function createMainPage({
  pdf,
  fullName,
  birthday,
  locale,
}: CreateMainPageArgs) {
  const base = await getBaseContent(locale);

  addPage(pdf, 'ivory');

  const nameStyle = fitStyle(pdf, fullName, TYPE.coverTitle, CONTENT.width, 18);
  const nameLines = wrapText(pdf, fullName, nameStyle, CONTENT.width);

  const top = 96;
  macron(pdf, CONTENT.left, top);
  const nameBottom = drawLines(
    pdf,
    nameLines,
    CONTENT.left,
    top + MACRON.height + 8,
    nameStyle,
    PALETTE.paper.foreground,
  );
  hairline(pdf, CONTENT.left, CONTENT.right, nameBottom + 8);
  drawLines(
    pdf,
    [birthday.toLocaleDateString(locale)],
    CONTENT.left,
    nameBottom + 14,
    TYPE.title,
    PALETTE.paper.brand,
  );

  // Credits: split at column 7.
  const creditsTop = 236;
  hairline(pdf, CONTENT.left, CONTENT.right, creditsTop);
  const credits = [
    {
      x: colX(1),
      label: withoutColon(base.doneAt),
      value: TODAY_FULL_DATE.toLocaleDateString(locale),
    },
    {
      x: colX(7),
      label: withoutColon(base.mentorName),
      value: 'Carmelinda Araújo',
    },
  ];
  for (const { x, label, value } of credits) {
    const labelBottom = drawLines(
      pdf,
      wrapText(pdf, label, TYPE.label, spanW(5)),
      x,
      creditsTop + 5,
      TYPE.label,
      PALETTE.paper.brand,
    );
    drawLines(
      pdf,
      [value],
      x,
      labelBottom + 1.5,
      TYPE.lead,
      PALETTE.paper.foreground,
    );
  }

  return pdf;
}

export async function createUnificationSection(pdf: jsPDF, locale: string) {
  const base = await getBaseContent(locale);

  pdf = await createTitle({
    pdf,
    title: base.unifyingNumbersTitle,
    painting: 'guidance',
  });

  flowText(pdf, base.unifyingNumbersDescription, {
    style: TYPE.lead,
    gapAfter: 6,
  });

  pdf = await createSectionWithBulletPoints({
    pdf,
    title: base.whereIAmGoingTitle,
    description: base.whereIAmGoingDescription,
    list: base.whereIAmGoingList,
    extra: base.whereIAmGoingExtra,
  });

  pdf = await createSectionWithBulletPoints({
    pdf,
    title: base.toolsIAmUsingTitle,
    description: base.toolsIAmUsingDescription,
    list: base.toolsIAmUsingList,
  });

  pdf = await createSectionWithBulletPoints({
    pdf,
    title: base.questionsIAmAskingTitle,
    description: base.questionsIAmAskingDescription,
    list: base.questionsIAmAskingList,
  });

  return pdf;
}

/**
 * Closing page: the closing painting fading into ink, with the contact
 * details as a hairline table on the ink.
 */
export async function createContactPage(pdf: jsPDF, locale: string) {
  const base = await getBaseContent(locale);

  addPage(pdf, 'closing');
  pdf.addImage(
    closingJpeg,
    'JPEG',
    0,
    0,
    PAGE.width,
    PAGE.height,
    'closing',
    'FAST',
  );
  addLogo(pdf, 'light', CONTENT.left, GRID.margin, spanW(5));

  const rows = [
    { label: base.phone, value: [PHONE_NUMBER] },
    { label: base.email, value: [CONTACT_EMAIL] },
    { label: base.instagram, value: [BRAND_INSTAGRAM_USERNAME] },
    { label: base.website, value: [BRAND_WEBSITE] },
    { label: base.address, value: BRAND_ADDRESS },
  ];

  const valueStyle = TYPE.lead;
  const rowPadding = 2.6;
  const rowsHeight = rows.reduce(
    (sum, row) => sum + row.value.length * valueStyle.leading + rowPadding * 2,
    0,
  );

  let y = PAGE.height - GRID.margin - rowsHeight;
  const titleTop = y - 8 - TYPE.title.leading;
  macron(pdf, CONTENT.left, titleTop - 5 - MACRON.height);
  drawLines(
    pdf,
    [withoutColon(base.contacts)],
    CONTENT.left,
    titleTop,
    TYPE.title,
    PALETTE.onInk.foreground,
  );

  for (const row of rows) {
    hairline(pdf, CONTENT.left, CONTENT.right, y, PALETTE.onInk.border);
    drawLines(
      pdf,
      [withoutColon(row.label)],
      RAIL.x,
      y + rowPadding + (valueStyle.leading - TYPE.label.leading) / 2,
      TYPE.label,
      PALETTE.onInk.brand,
    );
    drawLines(
      pdf,
      row.value,
      BODY.x,
      y + rowPadding,
      valueStyle,
      PALETTE.onInk.foreground,
    );
    y += row.value.length * valueStyle.leading + rowPadding * 2;
  }
  hairline(pdf, CONTENT.left, CONTENT.right, y, PALETTE.onInk.border);

  return pdf;
}

function pageKind(pdf: jsPDF, page: number): PageKind {
  return getState(pdf).pages.get(page) ?? 'body';
}

/** Running header of the paper pages: wordmark, document title, hairline. */
export async function createHeader(pdf: jsPDF, locale: string, type: DocType) {
  const base = await getBaseContent(locale);

  const numberOfPages = pdf.getNumberOfPages();

  const title: Record<DocType, string> = {
    fullMap: base.lifeMapTitle,
    birthDay: base.birthDayTitle,
  };

  for (let index = 1; index <= numberOfPages; index++) {
    const kind = pageKind(pdf, index);
    if (kind !== 'body' && kind !== 'ivory') continue;
    pdf.setPage(index);

    const logoWidth = 30;
    const logoHeight = logoWidth * LOGO_RATIO;
    addLogo(
      pdf,
      'dark',
      CONTENT.left,
      HEADER_RULE_Y - 4.5 - logoHeight,
      logoWidth,
    );
    drawText(
      pdf,
      title[type],
      CONTENT.right,
      HEADER_RULE_Y - 4.5,
      TYPE.label,
      PALETTE.paper.brand,
      { align: 'right' },
    );
    hairline(pdf, CONTENT.left, CONTENT.right, HEADER_RULE_Y);
  }
  return pdf;
}

/** Running footer: hairline and the page number as a label. */
export async function createFooter(pdf: jsPDF) {
  const numberOfPages = pdf.getNumberOfPages();

  for (let index = 1; index <= numberOfPages; index++) {
    const kind = pageKind(pdf, index);
    if (kind === 'cover' || kind === 'closing') continue;
    pdf.setPage(index);

    hairline(pdf, CONTENT.left, CONTENT.right, FOOTER_RULE_Y);
    drawText(
      pdf,
      String(index).padStart(2, '0'),
      CONTENT.right,
      FOOTER_RULE_Y + 6,
      TYPE.label,
      PALETTE.paper.brand,
      { align: 'right' },
    );
  }
  return pdf;
}
