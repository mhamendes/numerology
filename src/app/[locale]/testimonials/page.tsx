import { getTranslations } from 'next-intl/server';
import React from 'react';

import { PageShell } from '@/components/brand/page-shell';

import { TestimonialList } from './testimonial-list';

export default async function Testimonials() {
  const t = await getTranslations('testimonials');

  return (
    <PageShell
      title={t('whatClientsSay')}
      lead={t('testimonialsDescription')}
      image="sabio"
    >
      <TestimonialList />
    </PageShell>
  );
}
