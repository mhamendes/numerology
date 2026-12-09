import { jsPDF } from 'jspdf';

import { AllPossibleNumbers } from '@/lib/numerology/types';

import {
  createTitle,
  flowHeading,
  flowRow,
  flowText,
  moveY,
  PaintingKey,
  TYPE,
} from './base';

type Text<T extends AllPossibleNumbers> = {
  title: string;
  description: string;
  items?: Record<T, string>;
};

type CreateSectionArgs<T extends AllPossibleNumbers> = {
  pdf: jsPDF;
  title: string;
  painting?: PaintingKey;
  result: {
    value: T;
    valuePrefix: string;
    info: {
      title: string;
      data: number[];
    }[];
  };
  text: Text<T>;
};

export async function createSectionWithListOfNumbers<
  T extends AllPossibleNumbers,
>({ pdf, title, painting, result, text }: CreateSectionArgs<T>) {
  pdf = await createTitle({ pdf, title, painting });

  flowText(pdf, text.description, { style: TYPE.lead, gapAfter: 6 });

  flowHeading(pdf, result.valuePrefix, {
    railFigure: `${result.value}`,
  });

  result.info.forEach(({ title, data }) => {
    if (!data.length) return;
    flowRow(pdf, title, data.join(', '));
  });
  moveY(pdf, 6);

  if (text.items) {
    flowText(pdf, text.items[result.value]);
  }

  return pdf;
}
