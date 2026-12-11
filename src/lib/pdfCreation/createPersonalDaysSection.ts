import { jsPDF } from 'jspdf';

import { getMonthString } from '@/lib/date';
import { getPersonalDays } from '@/lib/numerology/numbers';

import {
  BODY,
  CONTENT,
  createTitle,
  drawLines,
  ensureSpace,
  flowHeading,
  flowText,
  getY,
  hairline,
  PALETTE,
  RAIL,
  resize,
  setY,
  TextStyle,
  TYPE,
} from './base';

type TextItem = {
  title: string;
  data: string;
};

type Text = {
  title: string;
  description: string;
  items: TextItem[];
};

type CreateSectionArgs = {
  pdf: jsPDF;
  title: string;
  results: ReturnType<typeof getPersonalDays>;
  text: Text;
  locale: string;
};

export async function createPersonalDaysSection({
  pdf,
  title,
  results,
  text,
  locale,
}: CreateSectionArgs) {
  const personalDatesExtraContentBase = (
    await import(`src/assets/documents/pt-br/personalDatesExtraContent.json`)
  ).default;
  const personalDatesExtraContent =
    ((
      await import(
        `src/assets/documents/${locale}/personalDatesExtraContent.json`
      )
    ).default as typeof personalDatesExtraContentBase) ??
    personalDatesExtraContentBase;

  pdf = await createTitle({ pdf, title });

  flowText(pdf, text.description, { style: TYPE.lead, gapAfter: 6 });

  const invertedMatrix = invertMatrix({
    matrix: results.map((result) => ({
      days: result.days,
    })),
  });

  // Hairline table: the row labels sit in the rail, one column per month in
  // the text column.
  const cellStyle = resize(TYPE.body, 8.5);
  const cellStrong = resize(TYPE.strong, 8.5);
  const rows: TableRow[] = [
    {
      label: personalDatesExtraContent.month,
      cells: getMonths(results, locale),
      style: TYPE.label,
      color: PALETTE.paper.brand,
      height: 6.4,
    },
    {
      label: personalDatesExtraContent.monthPersonal,
      cells: results.map((result) => `${result.monthNumber}`),
      style: cellStrong,
      color: PALETTE.paper.foreground,
      height: 6.4,
    },
    {
      label: personalDatesExtraContent.day,
      cells: [],
      style: TYPE.label,
      color: PALETTE.paper.brand,
      height: 6.4,
      strongRule: true,
    },
    ...invertedMatrix.map((row, idx) => ({
      label: `${idx + 1}`,
      labelStyle: cellStyle,
      cells: row.map((item) => `${item}`),
      style: cellStyle,
      color: PALETTE.paper.foreground,
      height: 4.8,
    })),
  ];

  // The table is kept in one piece.
  ensureSpace(
    pdf,
    rows.reduce((sum, row) => sum + row.height, 0),
  );

  const cellWidth = BODY.width / Math.max(results.length, 1);
  let y = getY(pdf);
  for (const row of rows) {
    hairline(
      pdf,
      CONTENT.left,
      CONTENT.right,
      y,
      row.strongRule ? PALETTE.sand : PALETTE.paper.border,
    );
    const labelStyle = row.labelStyle ?? TYPE.label;
    drawLines(
      pdf,
      [row.label],
      RAIL.x,
      y + (row.height - labelStyle.leading) / 2,
      labelStyle,
      row.labelStyle ? PALETTE.paper.muted : PALETTE.paper.brand,
    );
    row.cells.forEach((cell, idx) => {
      drawLines(
        pdf,
        [cell],
        BODY.x + idx * cellWidth,
        y + (row.height - row.style.leading) / 2,
        row.style,
        row.color,
      );
    });
    y += row.height;
  }
  hairline(pdf, CONTENT.left, CONTENT.right, y);
  setY(pdf, y);

  pdf = await createTitle({
    pdf,
    title: personalDatesExtraContent.title,
  });

  for (const textItem of text.items) {
    flowHeading(pdf, textItem.title);
    flowText(pdf, textItem.data);
  }

  return pdf;
}

type TableRow = {
  label: string;
  /** Day rows set their label as a figure, not as an uppercase label. */
  labelStyle?: TextStyle;
  cells: string[];
  style: TextStyle;
  color: string;
  height: number;
  /** Sand rule above the row (separates the head from the days). */
  strongRule?: boolean;
};

const getMonths = (
  data: {
    month: number;
  }[],
  locale: string,
) => {
  return data.map((item) => {
    return getMonthString(item.month, locale);
  });
};

type MatrixArgs = {
  matrix: {
    days: number[];
  }[];
};

const invertMatrix = ({ matrix }: MatrixArgs) => {
  const inverted = matrix[0].days.map((_, index) =>
    matrix.map((row) => row.days[index] ?? ''),
  );
  return inverted;
};
