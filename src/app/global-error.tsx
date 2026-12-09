'use client';
import { useEffect } from 'react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    // global-error must include html and body tags
    <html>
      <body>
        <div className="flex w-full grow items-center justify-center px-4 py-16">
          <div className="mx-auto w-4xl max-w-4xl">
            <Card className="text-center">
              <CardHeader>
                <CardTitle className="font-display text-display-sm font-normal uppercase">
                  ERROR
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="mb-6 text-muted-foreground">
                  Something went wrong. Please try again.
                </CardDescription>
                <Button onClick={reset}>Try again</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </body>
    </html>
  );
}
