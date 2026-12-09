import { getDate } from 'date-fns';
import { jsPDF } from 'jspdf';

import { getNumerologyResponse } from '@/actions/getNumerologyResponse';

import {
  addPage,
  colX,
  CONTENT,
  drawLines,
  flowText,
  getY,
  hairline,
  macron,
  moveY,
  PALETTE,
  resize,
  setY,
  spanW,
  textWidth,
  TYPE,
  wrapText,
} from './base';

type CreateReportArgs = {
  pdf: jsPDF;
  fullName: string;
  birthday: Date;
  numerologyResponse: Awaited<ReturnType<typeof getNumerologyResponse>>;
  locale: string;
};

export async function createReport({
  pdf,
  fullName,
  birthday,
  numerologyResponse,
  locale,
}: CreateReportArgs) {
  const reportExtraContentBase = (
    await import(`src/assets/documents/pt-br/reportExtraContent.json`)
  ).default;
  const reportExtraContent =
    ((await import(`src/assets/documents/${locale}/reportExtraContent.json`))
      .default as typeof reportExtraContentBase) ?? reportExtraContentBase;

  const ascensionDegreeBase = (
    await import(`src/assets/documents/pt-br/19-ascensionDegree.json`)
  ).default;
  const ascensionDegree =
    ((await import(`src/assets/documents/${locale}/19-ascensionDegree.json`))
      .default as typeof ascensionDegreeBase) ?? ascensionDegreeBase;

  const favorableColorsBase = (
    await import(`src/assets/documents/pt-br/20-favorableColors.json`)
  ).default;
  const favorableColors =
    ((await import(`src/assets/documents/${locale}/20-favorableColors.json`))
      .default as typeof favorableColorsBase) ?? favorableColorsBase;

  addPage(pdf);

  // Heading: macron, label, name, birth date.
  let y = getY(pdf);
  macron(pdf, CONTENT.left, y);
  y = drawLines(
    pdf,
    [reportExtraContent.reportTitle],
    CONTENT.left,
    y + 5.4,
    TYPE.label,
    PALETTE.paper.brand,
  );
  y = drawLines(
    pdf,
    wrapText(pdf, fullName, TYPE.title, CONTENT.width),
    CONTENT.left,
    y + 2,
    TYPE.title,
    PALETTE.paper.foreground,
  );
  y = drawLines(
    pdf,
    [
      reportExtraContent.birthday.replace(
        '{{birthday}}',
        birthday.toLocaleDateString(locale),
      ),
    ],
    CONTENT.left,
    y + 2,
    TYPE.body,
    PALETTE.paper.muted,
  );
  setY(pdf, y + 9);

  // Number tiles: four per row, three columns each.
  const tileRows: { labels: string[]; values: (string | number)[] }[] = [
    {
      labels: reportExtraContent.head1[0],
      values: [
        numerologyResponse.motivationNumber,
        numerologyResponse.impressionNumber,
        numerologyResponse.expressionNumber,
        getDate(birthday),
      ],
    },
    {
      labels: reportExtraContent.head2[0],
      values: [
        numerologyResponse.psychicNumber,
        numerologyResponse.destinyNumber,
        numerologyResponse.missionNumber,
        numerologyResponse.hiddenTalentNumber,
      ],
    },
    {
      labels: reportExtraContent.head3[0],
      values: [
        numerologyResponse.karmicLessons.join(', '),
        numerologyResponse.karmicDebts.join(', '),
        numerologyResponse.hiddenTendencies.join(', '),
        numerologyResponse.subconsciousResponse,
      ],
    },
    {
      labels: reportExtraContent.head4[0],
      values: [
        reportExtraContent.head4FirstRow
          .replace(
            '{{firstEnergyNumber}}',
            numerologyResponse.lifeCycles.first.energyNumber,
          )
          .replace(
            '{{secondEnergyNumber}}',
            numerologyResponse.lifeCycles.second.energyNumber,
          )
          .replace(
            '{{thirdEnergyNumber}}',
            numerologyResponse.lifeCycles.third.energyNumber,
          ),
        reportExtraContent.head4SecondRow
          .replace(
            '{{firstNumber}}',
            numerologyResponse.challenges.first.number,
          )
          .replace(
            '{{secondNumber}}',
            numerologyResponse.challenges.second.number,
          )
          .replace('{{mainNumber}}', numerologyResponse.challenges.main.number),
        reportExtraContent.head4ThirdRow
          .replace(
            '{{firstDecisiveMomentNumber}}',
            numerologyResponse.decisiveMoments.first.number,
          )
          .replace(
            '{{secondDecisiveMomentNumber}}',
            numerologyResponse.decisiveMoments.second.number,
          )
          .replace(
            '{{thirdDecisiveMomentNumber}}',
            numerologyResponse.decisiveMoments.third.number,
          )
          .replace(
            '{{fourthDecisiveMomentNumber}}',
            numerologyResponse.decisiveMoments.fourth.number,
          ),
        numerologyResponse.personalYears[0].number,
      ],
    },
  ];

  for (const row of tileRows) {
    drawTileRow(pdf, row.labels, row.values.map(String));
  }
  hairline(pdf, CONTENT.left, CONTENT.right, getY(pdf));
  moveY(pdf, 9);

  // Notes: label in the rail, text in the text column.
  const notes = [
    {
      label: reportExtraContent.ascensionDegree,
      text: ascensionDegree.items[numerologyResponse.ascensionDegree].data,
    },
    {
      label: reportExtraContent.favorableColors,
      text: reportExtraContent.favorableColorsDescription.replace(
        '{{favorableColors}}',
        favorableColors.items[numerologyResponse.favorableColors].data,
      ),
    },
    {
      label: reportExtraContent.favorableDays,
      text: numerologyResponse.favorableDays.join(' - '),
    },
    {
      label: reportExtraContent.more,
      text: reportExtraContent.moreDescription,
    },
  ];
  for (const note of notes) {
    flowText(pdf, note.text, { railLabel: note.label, gapAfter: 5 });
  }

  return pdf;
}

const TILE = {
  columns: 3,
  paddingTop: 3.2,
  /** Room for a label that wraps to two lines. */
  labelHeight: TYPE.label.leading * 2,
  gap: 1.5,
  paddingBottom: 4.5,
} as const;

/**
 * A row of four number tiles on the grid: hairline, small uppercase label,
 * large figure. A value with several lines ("1º - 5\n2º - 7") is set as a
 * short list instead.
 */
function drawTileRow(pdf: jsPDF, labels: string[], values: string[]) {
  const top = getY(pdf);
  const width = spanW(TILE.columns);
  // Values stop one gutter short of the next tile.
  const valueWidth = width - 4;
  const valueTop = top + TILE.paddingTop + TILE.labelHeight + TILE.gap;
  let valueHeight: number = TYPE.figure.leading;

  hairline(pdf, CONTENT.left, CONTENT.right, top);

  values.forEach((value, index) => {
    const x = colX(1 + index * TILE.columns);
    drawLines(
      pdf,
      wrapText(pdf, labels[index] ?? '', TYPE.label, width).slice(0, 2),
      x,
      top + TILE.paddingTop,
      TYPE.label,
      PALETTE.paper.brand,
    );

    const lines = value.split('\n').filter((line) => line.trim());
    if (lines.length > 1) {
      const bottom = drawLines(
        pdf,
        lines,
        x,
        valueTop,
        TYPE.lead,
        PALETTE.paper.foreground,
      );
      valueHeight = Math.max(valueHeight, bottom - valueTop);
      return;
    }

    if (!value.trim()) {
      drawLines(pdf, ['–'], x, valueTop, TYPE.figure, PALETTE.paper.border);
      return;
    }

    // A long list of numbers is set smaller so that it stays in its tile.
    let style = TYPE.figure;
    while (style.size > 11 && textWidth(pdf, value, style) > valueWidth) {
      style = resize(style, style.size - 1);
    }
    drawLines(
      pdf,
      wrapText(pdf, value, style, valueWidth),
      x,
      valueTop + (TYPE.figure.leading - style.leading) / 2,
      style,
      PALETTE.paper.foreground,
    );
  });

  setY(pdf, valueTop + valueHeight + TILE.paddingBottom);
}
