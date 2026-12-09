import { jsPDF } from 'jspdf';

import { getPersonalYears } from '@/lib/numerology/numbers';
import { OneToNineNumbers } from '@/lib/numerology/types';

import { createTitle, flowHeading, flowText, TYPE } from './base';

type TextItem = {
  title: string;
  data: string;
  orientation: string;
};

type Text = {
  title: string;
  description: string;
  items: Record<OneToNineNumbers, TextItem>;
};

type CreateSectionArgs = {
  pdf: jsPDF;
  title: string;
  results: ReturnType<typeof getPersonalYears>;
  text: Text;
  locale: string;
};

export async function createPersonalYearSection({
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

  pdf = await createTitle({ pdf, title, painting: 'personalYears' });

  flowText(pdf, text.description, { style: TYPE.lead, gapAfter: 6 });

  for (let i = 0; i < results.length; i++) {
    const result = results[i];
    const item = text.items[result.number];

    if (!item) {
      continue;
    }

    flowHeading(pdf, item.title, {
      railFigure: `${result.number}`,
      eyebrow: personalDatesExtraContent.period
        .replace('{{start}}', result.start)
        .replace('{{endText}}', result.end),
    });
    flowText(pdf, item.data);

    if (item.orientation) {
      flowText(pdf, item.orientation, {
        railLabel: personalDatesExtraContent.orientation,
      });
    }
  }

  return pdf;
}
