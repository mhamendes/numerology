'use client';

import { useTranslations } from 'next-intl';
import React, { useEffect, useState } from 'react';

import { useBooking } from '@/app/[locale]/booking/(components)/context';
import { Button } from '@/components/ui/button';
import { usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

export const LIFE_MAP_BOOKING_URL = '/booking?productId=life-map';

function useLifeMap() {
  const { products } = useBooking();
  return products.find((product) => product.id === 'life-map');
}

/** "Mapa da Vida · 12x de R$ 30,61 ou R$ 296 à vista", in the visitor's currency. */
export function LifeMapPrice({ className }: { className?: string }) {
  const t = useTranslations('services');
  const product = useLifeMap();
  if (!product) return null;

  return (
    <p
      className={cn(
        'font-mono text-label tracking-[0.14em] uppercase',
        className,
      )}
    >
      {product.title}
      {' · '}
      {product.maxInstallments && product.installmentsPrice ? (
        <>
          {t.rich('installmentPrice', {
            installmentsPrice: product.installmentsPrice,
            maxInstallments: product.maxInstallments,
            big: (chunks) => <span>{chunks}</span>,
          })}{' '}
          {t('fullPrice', { price: product.price })}
        </>
      ) : (
        product.price
      )}
    </p>
  );
}

/** Primary purchase button: goes straight to the Life Map order form. */
export function LifeMapBuyButton({
  className,
  href = LIFE_MAP_BOOKING_URL,
}: {
  className?: string;
  href?: string;
}) {
  const t = useTranslations('booking');
  const product = useLifeMap();
  if (!product) return null;

  if (href.startsWith('#')) {
    return (
      <Button size="lg" className={className} asChild>
        <a href={href}>{t('buyYourMap')}</a>
      </Button>
    );
  }
  return (
    <Button size="lg" className={className} to={href}>
      {t('buyYourMap')}
    </Button>
  );
}

/**
 * Mobile-only bar that keeps the Life Map price and purchase button in reach
 * while the visitor reads. Hidden at the top of the page and next to the footer.
 */
export function LifeMapBuyBar() {
  const t = useTranslations('services');
  const product = useLifeMap();
  const pathname = usePathname();
  const [isVisible, setIsVisible] = useState(false);

  const isHome = pathname === '/';
  const isLifeMap = pathname === '/life-map';

  useEffect(() => {
    const onScroll = () => {
      const fromEnd =
        document.documentElement.scrollHeight -
        window.scrollY -
        window.innerHeight;
      setIsVisible(window.scrollY > 600 && fromEnd > 320);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  if (!product || (!isHome && !isLifeMap)) return null;

  return (
    <div
      className={cn(
        'theme-ink border-border fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t px-5 py-3 transition-transform duration-300 md:hidden',
        isVisible ? 'translate-y-0' : 'translate-y-full',
      )}
      aria-hidden={!isVisible}
    >
      <div className="min-w-0">
        <p className="label truncate">{product.title}</p>
        <p className="font-display text-display-sm leading-none">
          {product.installmentsPrice && product.maxInstallments
            ? t.rich('installmentPrice', {
                installmentsPrice: product.installmentsPrice,
                maxInstallments: product.maxInstallments,
                big: (chunks) => <span>{chunks}</span>,
              })
            : product.price}
        </p>
      </div>
      {isLifeMap ? (
        <Button className="shrink-0" tabIndex={isVisible ? 0 : -1} asChild>
          <a href="#buy">{t('calculateNow')}</a>
        </Button>
      ) : (
        <Button
          className="shrink-0"
          tabIndex={isVisible ? 0 : -1}
          to={LIFE_MAP_BOOKING_URL}
        >
          {t('calculateNow')}
        </Button>
      )}
    </div>
  );
}
