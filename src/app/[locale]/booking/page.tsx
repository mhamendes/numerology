'use client';

import { useTranslations } from 'next-intl';
import React from 'react';

import BusinessForm from './(components)/business-form';
import { useBooking } from './(components)/context';
import LifeMapForm from './(components)/life-map-form';
import RelationshipForm from './(components)/relationship-form';
import ServiceSelection from './(components)/service-selection';

export default function Booking() {
  const t = useTranslations('booking');
  const { step, selectedProduct } = useBooking();

  if (step === 1) {
    return <ServiceSelection />;
  }

  if (step === 2 && selectedProduct) {
    return (
      <section>
        <h2 className="subhead mb-6">{t('yourInformation')}</h2>
        {/* The forms are written as card content; here they sit on the page. */}
        <div className="*:p-0">
          {['life-map', 'personal-reading'].includes(
            selectedProduct?.id ?? '',
          ) ? (
            <LifeMapForm />
          ) : null}
          {selectedProduct?.id === 'relationship-compatibility' ? (
            <RelationshipForm />
          ) : null}
          {selectedProduct?.id === 'business-numerology' ? (
            <BusinessForm />
          ) : null}
        </div>
      </section>
    );
  }

  return null;
}
