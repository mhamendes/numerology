'use client';

import { CheckIcon } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React from 'react';

import { cn } from '@/lib/utils';

import { useBooking } from './(components)/context';

const two = (value: number) => String(value).padStart(2, '0');

/**
 * Booking flow. One screen, no page opener: the title and the list of steps
 * stay on columns 1–5 and the current step sits on columns 7–12, so the whole
 * step is visible without scrolling on a desktop screen.
 */
export default function Layout({ children }: { children: React.ReactNode }) {
  const t = useTranslations('booking');
  const searchParams = useSearchParams();

  const { step, selectedProduct, isLastStep } = useBooking();

  const productId = selectedProduct?.id ?? searchParams.get('productId');

  function getTitle() {
    if (!productId) {
      return t('selectYourProduct');
    }

    if (productId === 'life-map') {
      return t('buyYourMap');
    }

    return t('bookYourReading');
  }

  const steps = [
    t('selectService'),
    t('yourDetails'),
    t('payment'),
    t('confirmation'),
  ];
  const current = isLastStep ? steps.length : Math.min(step, steps.length);

  return (
    <div className="wrap grid-12 gap-y-8 py-8 md:py-12 lg:min-h-[calc(100svh-4.5rem)] lg:content-start lg:py-16">
      <aside className="col-span-full flex flex-col items-start gap-4 lg:sticky lg:top-28 lg:col-span-5 lg:gap-5">
        <span className="macron" aria-hidden="true" />
        <h1 className="text-display-md">{getTitle()}</h1>
        <p className="text-muted-foreground hidden lg:block">
          {t('bookingDescription')}
        </p>

        {/* Progress: one line that fills as the steps are completed. */}
        <div className="mt-2 w-full lg:mt-4">
          <div
            className="bg-border relative h-0.5 w-full"
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={steps.length}
            aria-valuenow={current}
            aria-valuetext={steps[current - 1]}
          >
            <div
              className="bg-brand absolute inset-y-0 left-0 transition-[width] duration-700 ease-out"
              style={{ width: `${(current / steps.length) * 100}%` }}
            />
          </div>

          {/* Small screens: only the current step. */}
          <p className="label mt-3 lg:hidden">
            {two(current)}° / {two(steps.length)}° · {steps[current - 1]}
          </p>

          <ol className="hidden lg:block">
            {steps.map((name, index) => {
              const number = index + 1;
              const isDone = number < current;
              const isCurrent = number === current;
              return (
                <li
                  key={name}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={cn(
                    'border-border flex items-center gap-4 border-b py-3 font-mono text-label tracking-[0.14em] uppercase transition-colors duration-500',
                    isCurrent
                      ? 'text-foreground'
                      : isDone
                        ? 'text-brand'
                        : 'text-muted-foreground/60',
                  )}
                >
                  <span className="w-8 shrink-0">{two(number)}°</span>
                  <span className="grow">{name}</span>
                  {isDone ? (
                    <CheckIcon
                      className="animate-step-in size-4"
                      aria-hidden="true"
                    />
                  ) : null}
                  {isCurrent ? (
                    <span
                      className="bg-brand animate-step-in size-2 rounded-full"
                      aria-hidden="true"
                    />
                  ) : null}
                </li>
              );
            })}
          </ol>
        </div>
      </aside>

      <div className="col-span-full lg:col-span-6 lg:col-start-7">
        {/* The key restarts the entrance animation whenever the step changes. */}
        <div key={`${current}-${productId ?? ''}`} className="animate-step-in">
          {children}
        </div>
      </div>
    </div>
  );
}
