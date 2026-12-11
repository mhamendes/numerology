import { jsPDF } from 'jspdf';

import { getMonthString } from '@/lib/date';
import { getPersonalMonths } from '@/lib/numerology/numbers';
import { DefaultNumbers } from '@/lib/numerology/types';

import { createTitle, flowHeading, flowText, TYPE } from './base';

type TextItem = {
  title: string;
  data: string;
};

type Text = {
  title: string;
  description: string;
  items: Record<DefaultNumbers, TextItem>;
};

type CreateSectionArgs = {
  pdf: jsPDF;
  title: string;
  results: ReturnType<typeof getPersonalMonths>;
  text: Text;
  locale: string;
};

export async function createPersonalMonthSection({
  pdf,
  title,
  results,
  text,
  locale,
}: CreateSectionArgs) {
  pdf = await createTitle({ pdf, title });

  flowText(pdf, text.description, { style: TYPE.lead, gapAfter: 6 });

  for (let i = 0; i < results.length; i++) {
    const result = results[i];
    const parsedNumber = `${result.number}` as DefaultNumbers;
    const item = text.items[parsedNumber];

    if (!item) {
      continue;
    }

    const { month, year, end } = result;

    flowHeading(
      pdf,
      await getTitle({
        baseTitle: item.title,
        month,
        year,
        end,
        start: i > 0 && results[i - 1].end ? results[i - 1].end : undefined,
        locale,
      }),
      { railFigure: parsedNumber },
    );
    flowText(pdf, item.data);
  }

  return pdf;
}

type GetTitleArgs = {
  baseTitle: string;
  month: number;
  year: number;
  start?: string;
  end?: string;
  locale: string;
};
async function getTitle({
  baseTitle,
  month,
  year,
  start,
  end,
  locale,
}: GetTitleArgs) {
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

  const date = `${getMonthString(month, locale)}/${year}`;

  if (end) {
    return personalDatesExtraContent.endTitle
      .replace('{{title}}', baseTitle)
      .replace('{{date}}', date)
      .replace('{{endDate}}', end);
  }

  if (start) {
    return personalDatesExtraContent.startTitle
      .replace('{{title}}', baseTitle)
      .replace('{{date}}', date)
      .replace('{{startDate}}', start);
  }

  return personalDatesExtraContent.baseTitle
    .replace('{{title}}', baseTitle)
    .replace('{{date}}', date);
}
