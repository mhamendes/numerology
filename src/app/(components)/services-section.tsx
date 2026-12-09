'use client';

import { useTranslations } from 'next-intl';
import React from 'react';

import { SectionHeading } from '@/components/brand/section-heading';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

import { useBooking } from '../[locale]/booking/(components)/context';

/** How many features a row lists before "+ n" on the compact (home) version. */
const COMPACT_FEATURES = 4;

/**
 * The services as a price list: one row per service across the 12 columns
 * (what it is · what it includes · price · action), closed by the custom
 * request row. `compact` shortens the feature list so the whole section fits
 * one screen; the services page shows every feature.
 */
export function ServicesSection({
  hideHeading = false,
  compact = false,
}: {
  hideHeading?: boolean;
  compact?: boolean;
}) {
  const t = useTranslations('services');
  const tHeader = useTranslations('header');
  const { products } = useBooking();

  // Life Map first.
  const orderedServices = [...products].sort((a, b) => {
    if (a.title === t('lifeMap')) return -1;
    if (b.title === t('lifeMap')) return 1;
    return 0;
  });

  const ROW = 'grid-12 border-border items-start gap-y-5 border-t py-6 lg:py-7';

  return (
    <div>
      {hideHeading ? null : (
        <SectionHeading
          title={t('ourNumerologyServices')}
          lead={t('servicesDescription')}
          className={compact ? 'mb-8 md:mb-10' : undefined}
        />
      )}

      <ul>
        {orderedServices.map((service, index) => {
          const shown = compact
            ? service.features.slice(0, COMPACT_FEATURES)
            : service.features;
          const hidden = service.features.length - shown.length;

          return (
            <li key={service.id} className={ROW}>
              <div className="col-span-full lg:col-span-4">
                <p
                  className={cn(
                    'label mb-2',
                    !service.popular && 'text-muted-foreground',
                  )}
                >
                  {String(index + 1).padStart(2, '0')}°
                  {service.popular ? ` · ${t('mostPopular')}` : null}
                </p>
                <h3 className="mb-2">{service.title}</h3>
                <p className="text-muted-foreground text-body-sm">
                  {service.description}
                </p>
              </div>

              <p className="text-body-sm col-span-full lg:col-span-4 lg:col-start-5 lg:pt-7">
                {shown.map((feature, idx) => (
                  <React.Fragment key={feature}>
                    {idx > 0 ? (
                      <span className="text-brand" aria-hidden="true">
                        {' · '}
                      </span>
                    ) : null}
                    {feature}
                  </React.Fragment>
                ))}
                {hidden > 0 ? (
                  <>
                    <span className="text-brand" aria-hidden="true">
                      {' · '}
                    </span>
                    <Link
                      href="/services"
                      className="text-brand underline-offset-4 hover:underline"
                    >
                      +{hidden}
                    </Link>
                  </>
                ) : null}
              </p>

              <div className="col-span-2 lg:col-start-9 lg:pt-5">
                {service.maxInstallments && service.installmentsPrice ? (
                  <>
                    <p className="text-muted-foreground text-body-sm whitespace-nowrap">
                      {t.rich('installmentPrice', {
                        installmentsPrice: service.installmentsPrice,
                        maxInstallments: service.maxInstallments,
                        big: (chunks) => (
                          <span className="font-display text-display-sm text-foreground ml-1">
                            {chunks}
                          </span>
                        ),
                      })}
                    </p>
                    <p className="text-muted-foreground text-body-sm whitespace-nowrap">
                      {t('fullPrice', { price: service.price })}
                    </p>
                  </>
                ) : (
                  <p className="font-display text-display-sm">
                    {service.price}
                  </p>
                )}
              </div>

              <Button
                className="col-span-2 lg:col-start-11 lg:mt-5"
                variant={service.popular ? 'default' : 'outline'}
                to={`/booking?productId=${service.id}`}
              >
                {service.title === t('lifeMap')
                  ? t('calculateNow')
                  : t('bookNow')}
              </Button>
            </li>
          );
        })}

        <li className={cn(ROW, 'border-b')}>
          <h3 className="col-span-full lg:col-span-4">{t('needCustom')}</h3>
          <p className="text-muted-foreground text-body-sm col-span-full lg:col-span-6 lg:col-start-5">
            {t('customDescription')}
          </p>
          <Button
            variant="outline"
            to="/contact"
            className="col-span-full sm:col-span-2 lg:col-start-11"
          >
            {tHeader('contact')}
          </Button>
        </li>
      </ul>
    </div>
  );
}
