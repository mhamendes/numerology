'use client';
import { CalendarIcon, CheckIcon } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React, { useEffect } from 'react';

import { useFacebookPixel } from '@/app/(components)/facebookPixel';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

import { useBooking } from '../(components)/context';

export default function BookingSuccess() {
  const t = useTranslations('booking');
  const { trackEvent, isLoaded } = useFacebookPixel();
  const { products } = useBooking();

  const searchParams = useSearchParams();
  const productId = searchParams.get('productId');

  useEffect(() => {
    if (isLoaded) {
      const product = products.find((p) => p.id === productId);

      if (product) {
        trackEvent('Purchase', {
          content_ids: [product.id],
          value: product.rawPrice,
          currency: product.currency,
        });
      }
    }
  }, [productId, trackEvent, isLoaded, products]);

  return (
    <Card className="text-center">
      <CardHeader>
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center border-border rounded-full border">
          <CheckIcon className="h-8 w-8 text-brand" />
        </div>
        <CardTitle className="font-display text-display-sm font-normal uppercase">
          {productId === 'life-map'
            ? t('lifeMapPaymentConfirmed')
            : t('bookingConfirmed')}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="mb-6 text-muted-foreground">
          {productId === 'life-map'
            ? t('lifeMapPaymentThankYou')
            : t('bookingThankYou')}
        </p>
        <div className="flex flex-col gap-2">
          <div className="mb-6 inline-block rounded-lg bg-secondary p-6">
            <div className="mb-2 flex items-center justify-center">
              <CalendarIcon className="mr-2 h-5 w-5 text-brand" />

              <span className="font-medium text-foreground">
                {t('nextSteps')}
              </span>
            </div>
            <p className="text-body-sm text-muted-foreground">
              {productId === 'life-map'
                ? t('lifeMapDelivery')
                : t('numerologistContact')}
            </p>
          </div>
          <Button to="/booking">
            {productId === 'life-map' ? t('buyAnother') : t('bookAnother')}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
