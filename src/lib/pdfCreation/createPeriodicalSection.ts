import { jsPDF } from 'jspdf';

import { AllPossibleNumbers } from '@/lib/numerology/types';

import { createTitle, flowHeading, flowText, PaintingKey, TYPE } from './base';

type TextItem<T extends AllPossibleNumbers> = {
  title: string;
  items: Record<T, string | null>;
};

type Text<T extends AllPossibleNumbers> = {
  title: string;
  description: string;
  sections: TextItem<T>[];
};

type CreateSectionArgs<T extends AllPossibleNumbers> = {
  pdf: jsPDF;
  title: string;
  painting?: PaintingKey;
  results: {
    number: T;
    start: number;
    end?: number;
  }[];
  text: Text<T>;
  locale: string;
};

export async function createPeriodicalSection<T extends AllPossibleNumbers>({
  pdf,
  title,
  painting,
  results,
  text,
  locale,
}: CreateSectionArgs<T>) {
  const periodicalExtraContentBase = (
    await import(`src/assets/documents/pt-br/periodicalExtraContent.json`)
  ).default;
  const periodicalExtraContent =
    ((
      await import(`src/assets/documents/${locale}/periodicalExtraContent.json`)
    ).default as typeof periodicalExtraContentBase) ??
    periodicalExtraContentBase;

  pdf = await createTitle({ pdf, title, painting });

  flowText(pdf, text.description, { style: TYPE.lead, gapAfter: 6 });

  for (let i = 0; i < text.sections.length; i++) {
    const section = text.sections[i];
    const result = results[i];
    const item = section.items[result.number];

    if (!item) {
      continue;
    }

    const endText = result.end
      ? periodicalExtraContent.endText1.replace(
          '{{endAge}}',
          result.end.toString(),
        )
      : periodicalExtraContent.endText2;

    flowHeading(
      pdf,
      periodicalExtraContent.head1
        .replace('{{title}}', section.title)
        .replace('{{number}}', result.number.toString())
        .replace('{{start}}', result.start.toString())
        .replace('{{endText}}', endText),
      { railFigure: result.number.toString() },
    );
    flowText(pdf, item);
  }

  return pdf;
}
