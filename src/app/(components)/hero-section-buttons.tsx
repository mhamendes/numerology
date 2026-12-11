'use client';

import { useTranslations } from 'next-intl';

import {
  LifeMapBuyButton,
  LifeMapPrice,
} from '@/components/brand/life-map-offer';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/** Two equal buttons, three grid columns each, with the price underneath. */
export function HeroSectionButtons({ className }: { className?: string }) {
  const t = useTranslations('hero');
  return (
    <div className={cn('flex flex-col gap-4', className)}>
      <div className="grid gap-(--grid-gap) sm:grid-cols-2">
        <LifeMapBuyButton className="text-ink hover:bg-ivory w-full bg-white" />
        <Button
          size="lg"
          variant="outline"
          className="hover:text-ink w-full border-white text-white hover:bg-white"
          to="/life-map"
        >
          {t('getLifeMap')}
        </Button>
      </div>
      <LifeMapPrice className="[text-shadow:0_0_30px_#000]" />
    </div>
  );
}
