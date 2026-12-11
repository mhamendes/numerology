import { jsPDF } from 'jspdf';

import { invertedTriangles } from '@/lib/numerology/invertedTriangles';
import { ArcaneNumbers, NegativeSequences } from '@/lib/numerology/types';

import {
  CONTENT,
  createTitle,
  ensureSpace,
  flowHeading,
  flowText,
  FONT,
  getY,
  moveY,
  PAGE,
  PALETTE,
  strokeWidth,
  TYPE,
} from './base';

type Text = {
  title: string;
  descriptionTriangle: string;
  descriptionNegativeSequences: string;
  items: Record<NegativeSequences, string>;
};

type ArcaneText = {
  title: string;
  description: string;
  items: Record<
    ArcaneNumbers,
    {
      title: string;
      data: string;
    }
  >;
};

type CreateSectionArgs = {
  pdf: jsPDF;
  title: string;
  arcanesTitle: string;
  result: ReturnType<typeof invertedTriangles>;
  text: Text;
  arcanesText: ArcaneText;
  locale: string;
};

export async function createInvertedTriangleSection({
  pdf,
  title,
  arcanesTitle,
  result,
  text,
  arcanesText,
  locale,
}: CreateSectionArgs) {
  const invertedTriangleExtraContentBase = (
    await import(`src/assets/documents/pt-br/invertedTriangleExtraContent.json`)
  ).default;
  const invertedTriangleExtraContent =
    ((
      await import(
        `src/assets/documents/${locale}/invertedTriangleExtraContent.json`
      )
    ).default as typeof invertedTriangleExtraContentBase) ??
    invertedTriangleExtraContentBase;

  pdf = await createTitle({ pdf, title, painting: 'invertedTriangle' });

  flowText(pdf, text.descriptionTriangle, { gapAfter: 6 });

  pdf = createInvertedTriangleImage({
    pdf,
    invertedTriangle: result.allTriangleSums,
    negativeSequences: result.negativeSequences,
  });

  flowText(pdf, text.descriptionNegativeSequences);

  result.negativeSequences.forEach((sequence) => {
    flowText(pdf, text.items[sequence], {
      railLabel: sequence.split('').join(' - '),
    });
  });

  flowText(
    pdf,
    invertedTriangleExtraContent.head1
      .replace('{{age}}', result.currentAge.toString())
      .replace('{{arcane}}', result.currentArcane)
      .replace('{{arcaneEndAge}}', result.currentArcaneEndAge.toString()),
  );

  flowText(
    pdf,
    invertedTriangleExtraContent.head2.replace(
      '{{arcane}}',
      result.singleDigitArcane.toString(),
    ),
  );

  flowText(pdf, invertedTriangleExtraContent.head3, {
    gapAfter: 1,
    keepWithNext: 2,
  });
  flowText(pdf, result.arcanePairs.join(' - '), { style: TYPE.strong });

  const arcaneDuration = await getArcaneDuration({
    locale,
    ...result.timeOfEachArcane,
  });
  flowText(
    pdf,
    invertedTriangleExtraContent.head4.replace(
      '{{arcaneDuration}}',
      arcaneDuration,
    ),
  );

  pdf = await createTitle({ pdf, title: arcanesTitle });

  flowText(pdf, arcanesText.description, { style: TYPE.lead, gapAfter: 6 });

  Array.from(
    new Set([result.singleDigitArcane, ...result.arcanePairs]),
  ).forEach((arcane) => {
    const currentText = arcanesText.items[arcane];
    flowHeading(pdf, currentText.title, { railFigure: `${arcane}` });
    flowText(pdf, currentText.data);
  });

  return pdf;
}

async function getArcaneDuration({
  locale,
  years,
  months,
}: {
  locale: string;
  years: number;
  months: number;
}) {
  const invertedTriangleExtraContentBase = (
    await import(`src/assets/documents/pt-br/invertedTriangleExtraContent.json`)
  ).default;
  const invertedTriangleExtraContent =
    ((
      await import(
        `src/assets/documents/${locale}/invertedTriangleExtraContent.json`
      )
    ).default as typeof invertedTriangleExtraContentBase) ??
    invertedTriangleExtraContentBase;

  const monthsText =
    months === 1
      ? invertedTriangleExtraContent.month
      : invertedTriangleExtraContent.months;
  const yearsText =
    years === 1
      ? invertedTriangleExtraContent.year
      : invertedTriangleExtraContent.years;

  if (months === 0) return `${years} ${yearsText}`;
  return `${years} ${yearsText} ${invertedTriangleExtraContent.and} ${months} ${monthsText}`;
}

type CreateInvertedTriangleImage = {
  pdf: jsPDF;
  invertedTriangle: string[][];
  negativeSequences: string[];
};

/** Each character sits in a 4 × 5 mm cell; every row is indented by half a cell. */
const CELL = { width: 4, height: 5 } as const;
const PANEL_PADDING = 8;
const FIGURE_SIZE = 11;

/**
 * The triangle keeps its geometry (the name on the first row, one row of sums
 * per step, centred on the page) and sits on an ivory panel. Negative
 * sequences are set in bold on a gold tile. A name too long for the page
 * scales the whole figure down.
 */
function createInvertedTriangleImage({
  pdf,
  invertedTriangle,
  negativeSequences,
}: CreateInvertedTriangleImage) {
  const [name, ...rows] = invertedTriangle;
  const nameLength = name ? name.length : 0;

  const scale = Math.min(
    1,
    (CONTENT.width - PANEL_PADDING * 2) / Math.max(nameLength * CELL.width, 1),
    (CONTENT.bottom - CONTENT.top - PANEL_PADDING * 2 - 6) /
      Math.max(invertedTriangle.length * CELL.height, 1),
  );
  const cellWidth = CELL.width * scale;
  const cellHeight = CELL.height * scale;

  const totalHeight = invertedTriangle.length * cellHeight;
  const panelHeight = totalHeight + PANEL_PADDING * 2;
  ensureSpace(pdf, panelHeight + 6);

  const panelTop = getY(pdf);
  pdf.setFillColor(PALETTE.ivory);
  pdf.roundedRect(
    CONTENT.left,
    panelTop,
    CONTENT.width,
    panelHeight,
    0.5,
    0.5,
    'F',
  );

  const pageCenter = PAGE.width / 2;
  const rowTop = (row: number) => panelTop + PANEL_PADDING + row * cellHeight;

  const drawCell = (char: string, x: number, row: number, strong: boolean) => {
    pdf.setFont(
      strong ? FONT.strong.family : FONT.text.family,
      strong ? FONT.strong.style : FONT.text.style,
    );
    pdf.setFontSize(FIGURE_SIZE * scale);
    const color = strong ? PALETTE.plum : PALETTE.paper.foreground;
    const stroke = strong ? strokeWidth(FONT.strong, FIGURE_SIZE * scale) : 0;
    pdf.setTextColor(color);
    if (stroke) {
      pdf.setDrawColor(color);
      pdf.setLineWidth(stroke);
      pdf.setLineJoin('round');
    }
    pdf.text(char, x + cellWidth / 2, rowTop(row) + cellHeight * 0.72, {
      align: 'center',
      renderingMode: stroke ? 'fillThenStroke' : 'fill',
    });
  };

  const firstColumn = pageCenter - (nameLength * cellWidth) / 2;

  let startWidth: number = firstColumn;
  if (name) {
    name.forEach((char) => {
      drawCell(char, startWidth, 0, true);
      startWidth += cellWidth;
    });
  }

  rows.forEach((triangleRow, idx) => {
    startWidth = firstColumn + (idx * cellWidth) / 2;
    triangleRow.forEach((section) => {
      const isNegative = negativeSequences.some((sequence) =>
        section.includes(sequence),
      );

      section.split('').forEach((number) => {
        if (isNegative) {
          pdf.setFillColor(PALETTE.gold);
          pdf.rect(
            startWidth,
            rowTop(idx + 1) + cellHeight * 0.08,
            cellWidth,
            cellHeight * 0.84,
            'F',
          );
        }
        drawCell(number, startWidth, idx + 1, isNegative);
        startWidth += cellWidth;
      });
    });
  });

  moveY(pdf, panelHeight + 6);

  return pdf;
}
