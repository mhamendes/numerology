'use client';

import { useTranslations } from 'next-intl';
import React from 'react';

import {
  LifeMapBuyButton,
  LifeMapPrice,
} from '@/components/brand/life-map-offer';
import { NumbersCarousel } from '@/components/brand/numbers-carousel';
import { Band, PageShell } from '@/components/brand/page-shell';
import { SectionHeading } from '@/components/brand/section-heading';

export default function About() {
  const t = useTranslations('about');
  const tNumbers = useTranslations('numbers');

  const expertise = [
    { title: t('certifiedNumerologists'), text: t('certifiedDesc') },
    { title: t('personalizedApproach'), text: t('personalizedDesc') },
    { title: t('practicalGuidance'), text: t('practicalDesc') },
  ];

  return (
    <PageShell
      bare
      title={t('aboutCosmicNumbers')}
      lead={t('aboutDescription')}
      image="sabio"
    >
      <Band>
        <div className="grid-12 gap-y-12">
          <div className="col-span-full flex flex-col items-start gap-5 lg:col-span-5">
            <span className="macron" aria-hidden="true" />
            <h2 className="text-display-sm">{t('ourMission')}</h2>
            <p className="text-muted-foreground">{t('missionText1')}</p>
            <p className="text-muted-foreground">{t('missionText2')}</p>
          </div>
          <div className="col-span-full flex flex-col items-start gap-5 lg:col-span-6 lg:col-start-7">
            <span className="macron" aria-hidden="true" />
            <h2 className="text-display-sm">{t('ourApproach')}</h2>
            <p className="text-muted-foreground">{t('approachText1')}</p>
            <p className="text-muted-foreground">{t('approachText2')}</p>
          </div>
        </div>
      </Band>

      <Band tone="ink">
        <SectionHeading title={t('ourExpertise')} />
        <ol className="grid-12 gap-y-10">
          {expertise.map((item, index) => (
            <li
              key={item.title}
              className="border-brand col-span-full border-t-2 pt-6 lg:col-span-4"
            >
              <p className="label mb-4">
                {String(index + 1).padStart(2, '0')}°
              </p>
              <h3 className="subhead mb-2">{item.title}</h3>
              <p className="text-muted-foreground">{item.text}</p>
            </li>
          ))}
        </ol>
      </Band>

      <Band bleed>
        <div className="wrap">
          <SectionHeading
            label={tNumbers('label')}
            title={tNumbers('title')}
            lead={tNumbers('lead')}
          />
        </div>
        <NumbersCarousel />
      </Band>

      <Band tone="ink">
        <div className="grid-12 gap-y-8">
          <h2 className="col-span-full lg:col-span-5">
            {t('beginYourJourney')}
          </h2>
          <div className="col-span-full flex flex-col items-start gap-6 lg:col-span-6 lg:col-start-7">
            <p className="text-muted-foreground text-body-lg">
              {t('journeyText')}
            </p>
            <div className="flex flex-col gap-3">
              <LifeMapBuyButton />
              <LifeMapPrice className="text-muted-foreground" />
            </div>
          </div>
        </div>
      </Band>
    </PageShell>
  );
}
