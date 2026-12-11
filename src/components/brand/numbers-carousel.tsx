'use client';

import { ArrowLeftIcon, ArrowRightIcon } from 'lucide-react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import React, { useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/** One painting per number, in the brand book's order. */
const PAINTINGS = [
  '01-motivacao',
  '02-expressao',
  '03-impressao',
  '04-dia-natalicio',
  '05-talento-oculto',
  '06-vibracao-conjugal',
  '07-tendencia-oculta',
  '08-resposta-subconsciente',
  '09-destino',
  '10-missao',
  '11-karmicas',
  '12-ciclos',
  '13-momentos',
  '14-triangulo',
  '15-anos-pessoais',
  '16-orientacao',
];

const two = (value: number) => String(value).padStart(2, '0');

/**
 * The 16 numbers of the Life Map as painting cards. The track starts on the
 * page grid and bleeds to the right edge of the screen; it scrolls by touch,
 * trackpad, keyboard or the arrow buttons.
 */
export function NumbersCarousel({ className }: { className?: string }) {
  const t = useTranslations('numbers');
  const items = t.raw('items') as { name: string; text: string }[];
  const trackRef = useRef<HTMLOListElement>(null);
  const [first, setFirst] = useState(0);
  const [atEnd, setAtEnd] = useState(false);

  const stride = () => {
    const track = trackRef.current;
    const card = track?.firstElementChild as HTMLElement | null;
    if (!track || !card) return 0;
    return card.offsetWidth + parseFloat(getComputedStyle(track).columnGap);
  };

  const onScroll = () => {
    const track = trackRef.current;
    const step = stride();
    if (!track || !step) return;
    setFirst(Math.round(track.scrollLeft / step));
    setAtEnd(track.scrollLeft + track.clientWidth >= track.scrollWidth - 4);
  };

  const move = (direction: 1 | -1) => {
    const track = trackRef.current;
    const step = stride();
    if (!track || !step) return;
    const visible = Math.max(1, Math.floor(track.clientWidth / step) - 1);
    track.scrollBy({ left: direction * visible * step, behavior: 'smooth' });
  };

  return (
    <div className={cn('w-full', className)}>
      <ol
        ref={trackRef}
        onScroll={onScroll}
        tabIndex={0}
        aria-label={t('title')}
        className="bleed-track focus-visible:ring-ring outline-none focus-visible:ring-1"
      >
        {items.map((item, index) => (
          <li key={PAINTINGS[index]} className="plate group">
            <Image
              src={`/brand/img/${PAINTINGS[index]}.jpg`}
              alt=""
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 768px) 50vw, 82vw"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <div className="plate-shade" aria-hidden="true" />
            <div className="plate-body">
              <p className="plate-number">{two(index + 1)}°</p>
              <h3
                className="plate-title"
                data-long={item.name.length > 28 ? '' : undefined}
              >
                {item.name}
              </h3>
              <p className="plate-text">{item.text}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="wrap mt-6 flex items-center gap-6">
        <p className="label shrink-0" aria-live="polite">
          {two(first + 1)}° / {two(items.length)}°
        </p>
        <div className="bg-border relative h-px grow" aria-hidden="true">
          <div
            className="bg-foreground absolute inset-y-0 left-0 transition-[width] duration-300"
            style={{
              width: `${((atEnd ? items.length : first + 1) / items.length) * 100}%`,
            }}
          />
        </div>
        <div className="flex shrink-0 gap-2">
          <Button
            variant="outline"
            size="icon"
            className="size-12"
            onClick={() => move(-1)}
            disabled={first === 0}
            aria-label={t('previous')}
          >
            <ArrowLeftIcon className="size-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="size-12"
            onClick={() => move(1)}
            disabled={atEnd}
            aria-label={t('next')}
          >
            <ArrowRightIcon className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
