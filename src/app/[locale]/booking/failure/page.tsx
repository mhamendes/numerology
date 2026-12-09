import { XIcon } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import React from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default async function BookingFailure() {
  const t = await getTranslations('booking');

  return (
    <Card className="text-center">
      <CardHeader>
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
          <XIcon className="h-8 w-8 text-destructive" />
        </div>
        <CardTitle className="font-display text-display-sm font-normal uppercase">
          {t('paymentFailed')}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="mb-6 text-muted-foreground">
          {t('paymentFailedDescription')}
        </p>
        <div className="flex flex-col gap-2">
          <Button to="/booking">{t('tryAgain')}</Button>
        </div>
      </CardContent>
    </Card>
  );
}
