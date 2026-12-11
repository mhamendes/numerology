'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import React, { useEffect, useRef } from 'react';

import { schmalBearing } from '@/components/brand/optical-align';

import { HeroSectionButtons } from './hero-section-buttons';

// Four paintings; their seams sit on the page grid (columns 4, 7 and 10).
// Only the cover shows on small screens.
const COVER = 'capa';
const FRIEZE = [
  { src: '01-motivacao', shift: '-6%', delay: '0.35s' },
  { src: COVER, shift: '4%', delay: '0.05s' },
  { src: '10-missao', shift: '4%', delay: '0.2s' },
  { src: '15-anos-pessoais', shift: '-6%', delay: '0.5s' },
];

export function HeroSection() {
  const t = useTranslations('hero');
  const sectionRef = useRef<HTMLElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const word = wordRef.current;
    if (!section || !word) return;

    // The key word always spans the 12 columns, edge to edge. It grows until
    // it fills the width; on short screens the size is capped (so the faces
    // stay visible) and the letters are spaced out to reach the right edge.
    const fit = () => {
      const box = word.parentElement;
      const text = word.textContent?.trim().toLocaleUpperCase() ?? '';
      if (!box || text.length < 2) return;
      const weight = Number(getComputedStyle(word).fontWeight);
      // Ink overhang: the first and last glyphs' side bearings, in em.
      const bearings =
        (schmalBearing(text[0], weight) ?? 0) +
        (schmalBearing(text[text.length - 1], weight) ?? 0);
      word.style.letterSpacing = '0px';
      word.style.marginRight = '0px';
      word.style.fontSize = '100px';
      const emWidth = word.offsetWidth / 100 - bearings;
      const byWidth = box.clientWidth / emWidth;
      const byHeight = window.innerHeight * 0.44;
      const size = Math.min(byWidth, byHeight);
      const spacing = (box.clientWidth - size * emWidth) / (text.length - 1);
      word.style.fontSize = `${size.toFixed(2)}px`;
      word.style.letterSpacing = `${Math.max(0, spacing).toFixed(2)}px`;
      word.style.marginRight = `${(-Math.max(0, spacing)).toFixed(2)}px`;
      window.dispatchEvent(new Event('optical:refresh'));
    };
    fit();
    document.fonts?.ready.then(fit);
    window.addEventListener('resize', fit);

    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let queued = false;
    const onScroll = () => {
      if (queued || calm) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        const p = Math.min(1, window.scrollY / section.offsetHeight);
        section.style.setProperty('--p', p.toFixed(4));
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.removeEventListener('resize', fit);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="bg-ink relative isolate flex min-h-[max(100svh,40rem)] items-end overflow-hidden text-white [--p:0]"
    >
      <div className="frieze absolute inset-0 -z-20" aria-hidden="true">
        {FRIEZE.map((item) => (
          <div
            key={item.src}
            className={
              item.src === COVER ? 'relative' : 'relative hidden md:block'
            }
          >
            <div
              className="animate-hero-in absolute inset-x-0 -top-[8%] h-[116%] will-change-transform"
              style={{
                animationDelay: item.delay,
                translate: `0 calc(var(--p) * ${item.shift})`,
              }}
            >
              <Image
                src={`/brand/img/${item.src}.jpg`}
                alt=""
                fill
                priority={item.src === COVER}
                loading={item.src === COVER ? undefined : 'eager'}
                sizes="(min-width: 768px) 34vw, 100vw"
                className="object-cover object-[50%_22%]"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Ink gradient: white text is only allowed over a darkened image. */}
      <div
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(11,10,8,0.92)_0%,rgba(11,10,8,0.66)_38%,rgba(11,10,8,0.18)_72%,rgba(11,10,8,0.5)_100%)]"
        aria-hidden="true"
      />

      {/* Halo rings */}
      <div
        className="pointer-events-none absolute top-[34%] left-1/2 -z-10 aspect-square w-[min(90vw,68rem)] -translate-x-1/2 -translate-y-1/2"
        aria-hidden="true"
      >
        {['0s', '3s', '6s'].map((delay) => (
          <i
            key={delay}
            className="animate-halo absolute inset-0 rounded-full border border-white/50 opacity-0"
            style={{ animationDelay: delay }}
          />
        ))}
      </div>

      <div
        className="wrap pt-32 pb-8 md:pb-14"
        style={{ translate: '0 calc(var(--p) * -60px)' }}
      >
        <h1 className="[text-shadow:0_0_60px_rgba(0,0,0,0.45)]">
          <span className="block overflow-hidden">
            <span
              data-optical
              className="animate-rise mb-2 block text-display-md md:mb-4"
            >
              {t('unlockDestiny')}
            </span>
          </span>{' '}
          <span className="block overflow-hidden pt-[0.08em]">
            <span
              ref={wordRef}
              data-optical
              className="animate-rise inline-block text-display-xl leading-[0.9] font-extralight whitespace-nowrap [animation-delay:0.12s]"
            >
              {t('numerology')}
            </span>
          </span>
        </h1>
        <div className="grid-12 mt-6 gap-y-8 border-t border-white/35 pt-6 md:mt-8 md:pt-8">
          <p className="col-span-full text-body-lg [text-shadow:0_0_50px_#000] lg:col-span-5">
            {t('discoverHidden')}
          </p>
          <HeroSectionButtons className="col-span-full lg:col-span-6 lg:col-start-7" />
        </div>
      </div>
    </section>
  );
}
