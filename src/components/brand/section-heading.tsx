import React from 'react';

import { cn } from '@/lib/utils';

type SectionHeadingProps = {
  label?: React.ReactNode;
  title: React.ReactNode;
  lead?: React.ReactNode;
  as?: 'h1' | 'h2';
  /**
   * `split` (default for full-width bands): title on columns 1–6, lead on
   * columns 7–12. `stack`: everything in one column, for use inside a column.
   */
  layout?: 'split' | 'stack';
  className?: string;
};

/** Macron + mono label + display title + lead paragraph, left aligned. */
export function SectionHeading({
  label,
  title,
  lead,
  as: Tag = 'h2',
  layout = 'split',
  className,
}: SectionHeadingProps) {
  const heading = (
    <>
      <span className="macron" aria-hidden="true" />
      {label ? <p className="label">{label}</p> : null}
      <Tag>{title}</Tag>
    </>
  );
  const leadClass = 'text-muted-foreground text-body-lg';

  if (layout === 'stack') {
    return (
      <div className={cn('flex flex-col items-start gap-5', className)}>
        {heading}
        {lead ? <p className={leadClass}>{lead}</p> : null}
      </div>
    );
  }

  return (
    <div className={cn('grid-12 mb-10 items-end gap-y-5 md:mb-16', className)}>
      <div className="col-span-full flex flex-col items-start gap-5 lg:col-span-6">
        {heading}
      </div>
      {lead ? (
        <p className={cn(leadClass, 'col-span-full lg:col-span-6')}>{lead}</p>
      ) : null}
    </div>
  );
}
