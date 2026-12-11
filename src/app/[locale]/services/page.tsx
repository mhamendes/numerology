import { getTranslations } from 'next-intl/server';
import React from 'react';

import { ServicesSection } from '(components)/services-section';
import { PageShell } from '@/components/brand/page-shell';

export default async function Services() {
  const t = await getTranslations('services');
  const tHeader = await getTranslations('header');

  return (
    <PageShell
      label={tHeader('services')}
      title={t('ourNumerologyServices')}
      lead={t('servicesDescription')}
      image="capa"
    >
      <ServicesSection hideHeading />
    </PageShell>
  );
}
