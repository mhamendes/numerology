import { getDate } from 'date-fns';
import { jsPDF } from 'jspdf';

import { getNumerologyResponse } from '@/actions/getNumerologyResponse';
import { AllPossibleNumbers, DefaultNumbers } from '@/lib/numerology/types';

import { createTitle, flowHeading, flowText, PaintingKey, TYPE } from './base';
import { createChallengesSection } from './createChallengesSection';
import { createDecisiveMomentsSection } from './createDecisiveMomentsSection';
import { createInvertedTriangleSection } from './createInvertedTriangleSection';
import { createLifeCycleSection } from './createLifeCycleSection';
import { createPersonalDaysSection } from './createPersonalDaysSection';
import { createPersonalMonthSection } from './createPersonalMonthSection';
import { createPersonalYearSection } from './createPersonalYearSection';
import { createSectionWithListOfNumbers } from './createSectionWithListOfNumbers';

type CreateSectionsArgs = {
  pdf: jsPDF;
  fullName: string;
  birthday: Date;
  numerologyResponse: Awaited<ReturnType<typeof getNumerologyResponse>>;
  locale: string;
};

export async function createSections({
  pdf,
  birthday,
  numerologyResponse,
  locale,
}: CreateSectionsArgs) {
  const baseSectionTitles = (
    await import(`src/assets/documents/pt-br/sectionTitles.json`)
  ).default;
  const sectionTitles =
    ((await import(`src/assets/documents/${locale}/sectionTitles.json`))
      .default as typeof baseSectionTitles) ?? baseSectionTitles;

  const motivationNumberTextBase = (
    await import(`src/assets/documents/pt-br/01-motivation.json`)
  ).default;
  const motivationNumberText =
    ((await import(`src/assets/documents/${locale}/01-motivation.json`))
      .default as typeof motivationNumberTextBase) ?? motivationNumberTextBase;

  pdf = await createSection({
    pdf,
    title: sectionTitles.motivationNumber,
    painting: 'motivation',
    result: numerologyResponse.motivationNumber,
    text: motivationNumberText,
    locale,
  });

  const impressionNumberTextBase = (
    await import(`src/assets/documents/pt-br/02-impression.json`)
  ).default;
  const impressionNumberText =
    ((await import(`src/assets/documents/${locale}/02-impression.json`))
      .default as typeof impressionNumberTextBase) ?? impressionNumberTextBase;

  pdf = await createSection({
    pdf,
    title: sectionTitles.impressionNumber,
    painting: 'impression',
    result: numerologyResponse.impressionNumber,
    text: impressionNumberText,
    locale,
  });

  const expressionNumberTextBase = (
    await import(`src/assets/documents/pt-br/03-expression.json`)
  ).default;
  const expressionNumberText =
    ((await import(`src/assets/documents/${locale}/03-expression.json`))
      .default as typeof expressionNumberTextBase) ?? expressionNumberTextBase;

  pdf = await createSection({
    pdf,
    title: sectionTitles.expressionNumber,
    painting: 'expression',
    result: numerologyResponse.expressionNumber,
    text: expressionNumberText,
    locale,
  });

  const birthdayVibrationTextBase = (
    await import(`src/assets/documents/pt-br/04-birthDate.json`)
  ).default;
  const birthdayVibrationText =
    ((await import(`src/assets/documents/${locale}/04-birthDate.json`))
      .default as typeof birthdayVibrationTextBase) ??
    birthdayVibrationTextBase;

  pdf = await createSection({
    pdf,
    title: sectionTitles.birthdayVibration,
    painting: 'birthday',
    result: String(getDate(birthday)) as DefaultNumbers,
    text: birthdayVibrationText,
    locale,
  });

  const psychicNumberTextBase = (
    await import(`src/assets/documents/pt-br/05-psychicNumbers.json`)
  ).default;
  const psychicNumberText =
    ((await import(`src/assets/documents/${locale}/05-psychicNumbers.json`))
      .default as typeof psychicNumberTextBase) ?? psychicNumberTextBase;

  pdf = await createSection({
    pdf,
    title: sectionTitles.psychicNumber,
    result: numerologyResponse.psychicNumber,
    text: psychicNumberText,
    locale,
  });

  const destinyNumberTextBase = (
    await import(`src/assets/documents/pt-br/06-destiny.json`)
  ).default;
  const destinyNumberText =
    ((await import(`src/assets/documents/${locale}/06-destiny.json`))
      .default as typeof destinyNumberTextBase) ?? destinyNumberTextBase;

  pdf = await createSection({
    pdf,
    title: sectionTitles.destinyNumber,
    painting: 'destiny',
    result: numerologyResponse.destinyNumber,
    text: destinyNumberText,
    locale,
  });

  const missionNumberTextBase = (
    await import(`src/assets/documents/pt-br/07-mission.json`)
  ).default;
  const missionNumberText =
    ((await import(`src/assets/documents/${locale}/07-mission.json`))
      .default as typeof missionNumberTextBase) ?? missionNumberTextBase;

  pdf = await createSection({
    pdf,
    title: sectionTitles.missionNumber,
    painting: 'mission',
    result: numerologyResponse.missionNumber,
    text: missionNumberText,
    locale,
  });

  const hiddenTalentNumberTextBase = (
    await import(`src/assets/documents/pt-br/08-hiddenTalent.json`)
  ).default;
  const hiddenTalentNumberText =
    ((await import(`src/assets/documents/${locale}/08-hiddenTalent.json`))
      .default as typeof hiddenTalentNumberTextBase) ??
    hiddenTalentNumberTextBase;

  pdf = await createSection({
    pdf,
    title: sectionTitles.hiddenTalentNumber,
    painting: 'hiddenTalent',
    result: numerologyResponse.hiddenTalentNumber,
    text: hiddenTalentNumberText,
    locale,
  });

  const karmicLessonsTextBase = (
    await import(`src/assets/documents/pt-br/09-karmicLessons.json`)
  ).default;
  const karmicLessonsText =
    ((await import(`src/assets/documents/${locale}/09-karmicLessons.json`))
      .default as typeof karmicLessonsTextBase) ?? karmicLessonsTextBase;

  pdf = await createSectionWithMultipleResults({
    pdf,
    title: sectionTitles.karmicLessons,
    painting: 'karmic',
    results: numerologyResponse.karmicLessons,
    text: karmicLessonsText,
    locale,
  });

  const karmicDebtsTextBase = (
    await import(`src/assets/documents/pt-br/10-karmicDebts.json`)
  ).default;
  const karmicDebtsText =
    ((await import(`src/assets/documents/${locale}/10-karmicDebts.json`))
      .default as typeof karmicDebtsTextBase) ?? karmicDebtsTextBase;

  pdf = await createSectionWithMultipleResults({
    pdf,
    title: sectionTitles.karmicDebts,
    results: numerologyResponse.karmicDebts,
    text: karmicDebtsText,
    locale,
  });

  const hiddenTendenciesTextBase = (
    await import(`src/assets/documents/pt-br/11-hiddenTrends.json`)
  ).default;
  const hiddenTendenciesText =
    ((await import(`src/assets/documents/${locale}/11-hiddenTrends.json`))
      .default as typeof hiddenTendenciesTextBase) ?? hiddenTendenciesTextBase;

  pdf = await createSectionWithMultipleResults({
    pdf,
    title: sectionTitles.hiddenTendencies,
    painting: 'hiddenTendencies',
    results: numerologyResponse.hiddenTendencies,
    text: hiddenTendenciesText,
    locale,
  });

  const subconsciousResponseTextBase = (
    await import(`src/assets/documents/pt-br/12-subconsciousResponse.json`)
  ).default;
  const subconsciousResponseText =
    ((
      await import(
        `src/assets/documents/${locale}/12-subconsciousResponse.json`
      )
    ).default as typeof subconsciousResponseTextBase) ??
    subconsciousResponseTextBase;

  pdf = await createSection({
    pdf,
    title: sectionTitles.subconsciousResponse,
    painting: 'subconsciousResponse',
    result: numerologyResponse.subconsciousResponse,
    text: subconsciousResponseText,
    locale,
  });

  const lifeCyclesTextBase = (
    await import(`src/assets/documents/pt-br/13-lifeCycles.json`)
  ).default;
  const lifeCyclesText =
    ((await import(`src/assets/documents/${locale}/13-lifeCycles.json`))
      .default as typeof lifeCyclesTextBase) ?? lifeCyclesTextBase;

  pdf = await createLifeCycleSection({
    pdf,
    title: sectionTitles.lifeCycles,
    result: numerologyResponse.lifeCycles,
    text: lifeCyclesText,
    locale,
  });

  const challengesTextBase = (
    await import(`src/assets/documents/pt-br/14-challenge.json`)
  ).default;
  const challengesText =
    ((await import(`src/assets/documents/${locale}/14-challenge.json`))
      .default as typeof challengesTextBase) ?? challengesTextBase;

  pdf = await createChallengesSection({
    pdf,
    title: sectionTitles.challenges,
    result: numerologyResponse.challenges,
    text: challengesText,
    locale,
  });

  const decisiveMomentsTextBase = (
    await import(`src/assets/documents/pt-br/15-decisiveMoments.json`)
  ).default;
  const decisiveMomentsText =
    ((await import(`src/assets/documents/${locale}/15-decisiveMoments.json`))
      .default as typeof decisiveMomentsTextBase) ?? decisiveMomentsTextBase;

  pdf = await createDecisiveMomentsSection({
    pdf,
    title: sectionTitles.decisiveMoments,
    result: numerologyResponse.decisiveMoments,
    text: decisiveMomentsText,
    locale,
  });

  const personalYearTextBase = (
    await import(`src/assets/documents/pt-br/16-personalYear.json`)
  ).default;
  const personalYearText =
    ((await import(`src/assets/documents/${locale}/16-personalYear.json`))
      .default as typeof personalYearTextBase) ?? personalYearTextBase;

  pdf = await createPersonalYearSection({
    pdf,
    title: sectionTitles.personalYears,
    results: numerologyResponse.personalYears,
    text: personalYearText,
    locale,
  });

  const personalMonthTextBase = (
    await import(`src/assets/documents/pt-br/17-personalMonth.json`)
  ).default;
  const personalMonthText =
    ((await import(`src/assets/documents/${locale}/17-personalMonth.json`))
      .default as typeof personalMonthTextBase) ?? personalMonthTextBase;

  pdf = await createPersonalMonthSection({
    pdf,
    title: sectionTitles.personalMonths,
    results: numerologyResponse.personalMonths,
    text: personalMonthText,
    locale,
  });

  const personalDayTextBase = (
    await import(`src/assets/documents/pt-br/18-personalDay.json`)
  ).default;
  const personalDayText =
    ((await import(`src/assets/documents/${locale}/18-personalDay.json`))
      .default as typeof personalDayTextBase) ?? personalDayTextBase;

  pdf = await createPersonalDaysSection({
    pdf,
    title: sectionTitles.personalDays,
    results: numerologyResponse.personalDays,
    text: personalDayText,
    locale,
  });

  const compatibleNumbersTextBase = (
    await import(`src/assets/documents/pt-br/22-compatibleNumbers.json`)
  ).default;
  const compatibleNumbersText =
    ((await import(`src/assets/documents/${locale}/22-compatibleNumbers.json`))
      .default as typeof compatibleNumbersTextBase) ??
    compatibleNumbersTextBase;

  pdf = await createSectionWithListOfNumbers({
    pdf,
    title: sectionTitles.compatibleNumbers,
    result: {
      valuePrefix: sectionTitles.yourNumber,
      value: numerologyResponse.compatibleNumbers.value,
      info: [
        {
          title: sectionTitles.compatibleNumbers,
          data: numerologyResponse.compatibleNumbers.info.compatible,
        },
        {
          title: sectionTitles.neutralNumbers,
          data: numerologyResponse.compatibleNumbers.info.neutral,
        },
        {
          title: sectionTitles.incompatibleNumbers,
          data: numerologyResponse.compatibleNumbers.info.incompatible,
        },
      ],
    },
    text: compatibleNumbersText,
  });

  const conjugalVibrationTextBase = (
    await import(`src/assets/documents/pt-br/23-conjugalVibration.json`)
  ).default;
  const conjugalVibrationText =
    ((await import(`src/assets/documents/${locale}/23-conjugalVibration.json`))
      .default as typeof conjugalVibrationTextBase) ??
    conjugalVibrationTextBase;

  pdf = await createSectionWithListOfNumbers({
    pdf,
    title: sectionTitles.conjugalVibration,
    painting: 'conjugalVibration',
    result: {
      valuePrefix: sectionTitles.conjugalVibration,
      value: numerologyResponse.conjugalVibration.value,
      info: [
        {
          title: sectionTitles.vibrateWith,
          data: numerologyResponse.conjugalVibration.info.vibrate,
        },
        {
          title: sectionTitles.attracts,
          data: numerologyResponse.conjugalVibration.info.attracts,
        },
        {
          title: sectionTitles.oposes,
          data: numerologyResponse.conjugalVibration.info.oposes,
        },
        {
          title: sectionTitles.oposesProfoundly,
          data: numerologyResponse.conjugalVibration.info.oposesProfoundly,
        },
        {
          title: sectionTitles.passive,
          data: numerologyResponse.conjugalVibration.info.passive,
        },
      ],
    },
    text: conjugalVibrationText,
  });

  const invertedTriangleTextBase = (
    await import(`src/assets/documents/pt-br/24-invertedTriangle.json`)
  ).default;
  const invertedTriangleText =
    ((await import(`src/assets/documents/${locale}/24-invertedTriangle.json`))
      .default as typeof invertedTriangleTextBase) ?? invertedTriangleTextBase;

  const arcanesTextBase = (
    await import(`src/assets/documents/pt-br/25-arcanes.json`)
  ).default;
  const arcanesText =
    ((await import(`src/assets/documents/${locale}/25-arcanes.json`))
      .default as typeof arcanesTextBase) ?? arcanesTextBase;

  pdf = await createInvertedTriangleSection({
    pdf,
    locale,
    title: sectionTitles.invertedTriangle,
    result: numerologyResponse.invertedTrianglesData,
    text: invertedTriangleText,
    arcanesTitle: sectionTitles.yourArcanes,
    arcanesText: arcanesText,
  });

  return pdf;
}

type TextItem = {
  title: string;
  data?: string;
  positive?: string;
  negative?: string;
  orientation?: string;
  duplicate?: {
    title: string;
    data: string;
  };
  triplicate?: {
    title: string;
    data: string;
  };
};

type Text<T extends AllPossibleNumbers> = {
  title: string;
  description: string;
  items: Record<T, TextItem>;
};

type CreateSectionArgs<T extends AllPossibleNumbers> = {
  pdf: jsPDF;
  skipTitle?: boolean;
  title: string;
  /** Opens the chapter with this painting. */
  painting?: PaintingKey;
  result: T;
  ocurrences?: number;
  text: Text<T>;
  locale: string;
};

export async function createSection<T extends AllPossibleNumbers>({
  pdf,
  skipTitle,
  title,
  painting,
  result,
  ocurrences,
  text,
  locale,
}: CreateSectionArgs<T>) {
  const baseSectionSubtitles = (
    await import(`src/assets/documents/pt-br/sectionSubtitles.json`)
  ).default;
  const sectionSubtitles =
    ((await import(`src/assets/documents/${locale}/sectionSubtitles.json`))
      .default as typeof baseSectionSubtitles) ?? baseSectionSubtitles;

  if (!skipTitle) {
    pdf = await createTitle({ pdf, title, painting });
    flowText(pdf, text.description, { style: TYPE.lead, gapAfter: 6 });
  }

  const resultText = text.items[result];

  flowHeading(pdf, resultText.title, { railFigure: `${result}` });

  if (resultText.positive) {
    flowText(pdf, resultText.positive, {
      railLabel: sectionSubtitles.positive,
    });
  }

  if (resultText.negative) {
    flowText(pdf, resultText.negative, {
      railLabel: sectionSubtitles.negative,
    });
  }

  if (resultText.data) {
    flowText(pdf, resultText.data);
  }

  if (resultText.orientation) {
    flowText(pdf, resultText.orientation, {
      railLabel: sectionSubtitles.orientation,
    });
  }

  const ocurrencesText = getOcurrencesText({
    ocurrences,
    text: resultText,
  });
  if (ocurrencesText) {
    flowText(pdf, ocurrencesText.title, {
      style: TYPE.strong,
      railLabel: sectionSubtitles.attention,
      gapAfter: 1.5,
      keepWithNext: 2,
    });
    flowText(pdf, ocurrencesText.data);
  }

  return pdf;
}

function getOcurrencesText({
  ocurrences,
  text,
}: {
  ocurrences?: number;
  text: TextItem;
}) {
  if (ocurrences === 2) {
    return text.duplicate;
  }
  if (ocurrences === 3) {
    return text.triplicate;
  }

  return;
}

type CreateSectionWithMultipleResultsArgs<T extends AllPossibleNumbers> = Omit<
  CreateSectionArgs<T>,
  'result'
> & {
  results: T[];
};

async function createSectionWithMultipleResults<T extends AllPossibleNumbers>({
  pdf,
  results,
  title,
  painting,
  text,
  locale,
}: CreateSectionWithMultipleResultsArgs<T>) {
  const resultsSetArray = Array.from(new Set(results));

  const ocurrencesMap = results.reduce((acc, result) => {
    acc.set(result, (acc.get(result) ?? 0) + 1);
    return acc;
  }, new Map<T, number>());

  for (let i = 0; i < resultsSetArray.length; i++) {
    pdf = await createSection({
      pdf,
      skipTitle: i !== 0,
      title: title,
      painting,
      ocurrences: ocurrencesMap.get(resultsSetArray[i]),
      result: resultsSetArray[i],
      text,
      locale,
    });
  }

  return pdf;
}
