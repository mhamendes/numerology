'use client';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function Error({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  const t = useTranslations('error');

  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <div className="flex w-full grow items-center justify-center px-4 py-16">
      <div className="mx-auto w-4xl max-w-4xl">
        <Card className="text-center">
          <CardHeader>
            <CardTitle className="font-display text-display-sm font-normal uppercase">
              {t('title')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription className="mb-6 text-muted-foreground">
              {t('description')}
            </CardDescription>
            <Button to="/" onClick={reset}>
              {t('button')}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
