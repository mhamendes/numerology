import { getTranslations } from 'next-intl/server';
import React from 'react';

import { PageShell } from '@/components/brand/page-shell';

import { FaqList } from './faq-list';

export default async function QA() {
  const t = await getTranslations('qa');
  const tHeader = await getTranslations('header');

  return (
    <PageShell
      label={tHeader('qa')}
      title={t('frequentlyAskedQuestions')}
      lead={t('qaDescription')}
      image="pergaminho"
    >
      <div className="grid-12">
        <div className="col-span-full lg:col-span-9">
          <FaqList />
        </div>
      </div>
    </PageShell>
  );
}
