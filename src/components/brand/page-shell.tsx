import Image from 'next/image';
import React from 'react';

import { cn } from '@/lib/utils';

type PageShellProps = {
  label?: React.ReactNode;
  title: React.ReactNode;
  lead?: React.ReactNode;
  /** Buttons or price shown under the lead. */
  actions?: React.ReactNode;
  /** Painting from /public/brand/img (without extension). */
  image?: string;
  /**
   * Render the children as they are, so the page can build its own full-bleed
   * bands with `Band`. Without it the children sit in one padded container.
   */
  bare?: boolean;
  children: React.ReactNode;
  className?: string;
};

/**
 * Opening band of an inner page, on ink. The text sits on columns 1–5; the
 * painting runs from column 7 to the right edge of the screen (full bleed).
 */
export function PageShell({
  label,
  title,
  lead,
  actions,
  image,
  bare,
  children,
  className,
}: PageShellProps) {
  return (
    <div className="w-full">
      <section className="theme-ink border-border relative isolate overflow-hidden border-b">
        {image ? (
          <div className="relative aspect-[4/3] w-full bg-black lg:absolute lg:inset-y-0 lg:right-0 lg:left-[calc(50%+var(--grid-gap)/2)] lg:aspect-auto lg:w-auto">
            <Image
              src={`/brand/img/${image}.jpg`}
              alt=""
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover object-[50%_22%]"
            />
          </div>
        ) : null}
        <div
          className={cn(
            'wrap grid-12 items-end pt-10 pb-12 md:pb-16',
            image
              ? 'lg:min-h-[min(76svh,46rem)] lg:pt-24'
              : 'md:pt-20 lg:pt-24',
          )}
        >
          <div
            className={cn(
              'col-span-full flex flex-col items-start gap-5',
              image ? 'lg:col-span-5' : 'lg:col-span-9',
            )}
          >
            <span className="macron" aria-hidden="true" />
            {label ? <p className="label">{label}</p> : null}
            <h1>{title}</h1>
            {lead ? (
              <p className="text-muted-foreground text-body-lg">{lead}</p>
            ) : null}
            {actions ? (
              <div className="mt-2 flex flex-col gap-3">{actions}</div>
            ) : null}
          </div>
        </div>
      </section>
      {bare ? (
        children
      ) : (
        <div className={cn('wrap py-14 md:py-24', className)}>{children}</div>
      )}
    </div>
  );
}

type BandProps = {
  /** Force a surface; by default the band follows the visitor's theme. */
  tone?: 'ink' | 'ivory';
  id?: string;
  /** Skip the container, for content that bleeds to the screen edges. */
  bleed?: boolean;
  className?: string;
  children: React.ReactNode;
};

/** Full-width band of an inner page, with its content on the page grid. */
export function Band({ tone, id, bleed, className, children }: BandProps) {
  return (
    <section
      id={id}
      className={cn(
        'border-border border-b last:border-b-0',
        tone === 'ink' && 'theme-ink',
        tone === 'ivory' && 'theme-ivory',
        id && 'scroll-mt-24',
      )}
    >
      <div className={cn('py-14 md:py-24', !bleed && 'wrap', className)}>
        {children}
      </div>
    </section>
  );
}
