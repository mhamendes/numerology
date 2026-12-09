import jsPDF from 'jspdf';

import {
  BODY,
  drawLines,
  ensureSpace,
  flowHeading,
  flowText,
  getY,
  moveY,
  PALETTE,
  TYPE,
  wrapText,
} from './base';

type CreateSectionArgs = {
  pdf: jsPDF;
  title: string;
  description: string;
  /** Rows of items, as stored in the copy (each item starts with "• "). */
  list: string[][];
  extra?: string;
};

const BULLET = { size: 1.4, indent: 5 } as const;

export async function createSectionWithBulletPoints({
  pdf,
  title,
  description,
  list,
  extra,
}: CreateSectionArgs) {
  flowHeading(pdf, title);
  flowText(pdf, description, { gapAfter: 3 });

  const items = list
    .flat()
    .map((item) => item.replace(/^\s*[•\-–]\s*/, '').trim())
    .filter(Boolean);

  for (const item of items) {
    const lines = wrapText(pdf, item, TYPE.strong, BODY.width - BULLET.indent);
    const height = lines.length * TYPE.strong.leading;
    ensureSpace(pdf, height);

    const top = getY(pdf);
    pdf.setFillColor(PALETTE.sand);
    pdf.rect(
      BODY.x,
      top + (TYPE.strong.leading - BULLET.size) / 2,
      BULLET.size,
      BULLET.size,
      'F',
    );
    drawLines(
      pdf,
      lines,
      BODY.x + BULLET.indent,
      top,
      TYPE.strong,
      PALETTE.paper.foreground,
    );
    moveY(pdf, height + 0.8);
  }
  moveY(pdf, 3);

  if (extra) {
    flowText(pdf, extra);
  }

  return pdf;
}
