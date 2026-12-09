/**
 * Writes sample customer PDFs to disk so the layout can be checked without
 * the app. It mirrors `createNumerologyReturnDocument` and
 * `createBirthDayReturnDocument`, which are server actions and cannot be
 * imported from a plain script.
 *
 * Run from the repository root:
 *   node node_modules/.bin/tsx scripts/pdf-sample.ts [outDir] [locale ...]
 */
import './stub-server-only';

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { UTCDate } from '@date-fns/utc';
import { getDate } from 'date-fns';

import { getNumerologyResponse } from '@/actions/getNumerologyResponse';
import { DefaultNumbers } from '@/lib/numerology/types';
import {
  createContactPage,
  createDocumentCover,
  createFooter,
  createHeader,
  createIntroductionPage,
  createMainPage,
  createReport,
  createSections,
  createUnificationSection,
  getConfiguredPdf,
} from '@/lib/pdfCreation';
import { createSection } from '@/lib/pdfCreation/createSections';

const FULL_NAME = process.env.PDF_SAMPLE_NAME ?? 'Maria Clara Souza Lima';
const BIRTHDAY = new UTCDate(process.env.PDF_SAMPLE_BIRTHDAY ?? '1988-03-14');

async function lifeMap(locale: string) {
  const numerologyResponse = await getNumerologyResponse({
    fullName: FULL_NAME,
    birthday: BIRTHDAY,
  });
  const args = {
    pdf: await getConfiguredPdf(),
    fullName: FULL_NAME,
    birthday: BIRTHDAY,
    numerologyResponse,
    locale,
  };

  let pdf = await createDocumentCover(args.pdf, 'fullMap', {
    locale,
    fullName: FULL_NAME,
  });
  pdf = await createIntroductionPage(pdf, locale);
  pdf = await createMainPage(args);
  pdf = await createReport(args);
  pdf = await createSections(args);
  pdf = await createUnificationSection(pdf, locale);
  pdf = await createContactPage(pdf, locale);
  pdf = await createHeader(pdf, locale, 'fullMap');
  pdf = await createFooter(pdf);
  return pdf;
}

async function birthDay(locale: string) {
  let pdf = await getConfiguredPdf();
  pdf = await createDocumentCover(pdf, 'birthDay', {
    locale,
    fullName: FULL_NAME,
  });
  pdf = await createIntroductionPage(pdf, locale);
  pdf = await createMainPage({
    pdf,
    fullName: FULL_NAME,
    birthday: BIRTHDAY,
    locale,
  });

  const sectionTitles = (await import(`src/assets/documents/${locale}/sectionTitles.json`)).default;
  const text = (await import(`src/assets/documents/${locale}/04-birthDate.json`)).default;

  pdf = await createSection({
    pdf,
    title: sectionTitles.birthdayVibration,
    painting: 'birthday',
    result: String(getDate(BIRTHDAY)) as DefaultNumbers,
    text,
    locale,
  });
  pdf = await createContactPage(pdf, locale);
  pdf = await createHeader(pdf, locale, 'birthDay');
  pdf = await createFooter(pdf);
  return pdf;
}

async function main() {
  const [outDir = 'pdf-samples', ...locales] = process.argv.slice(2);
  await mkdir(outDir, { recursive: true });

  for (const locale of locales.length ? locales : ['pt-br']) {
    for (const [name, build] of [
      ['life-map', lifeMap],
      ['birth-day', birthDay],
    ] as const) {
      const pdf = await build(locale);
      const file = path.join(outDir, `${name}-${locale}.pdf`);
      const bytes = Buffer.from(pdf.output('arraybuffer'));
      await writeFile(file, bytes);
      console.log(
        `${file}  ${pdf.getNumberOfPages()} pages  ${(bytes.length / 1024).toFixed(0)} KB`,
      );
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
