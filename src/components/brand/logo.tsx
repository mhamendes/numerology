import { BRAND_NAME } from '@/lib/constants';
import { cn } from '@/lib/utils';

type LogoProps = {
  /** `light` = white wordmark (for ink or images), `dark` = ink wordmark, `auto` follows the theme. */
  tone?: 'auto' | 'light' | 'dark';
  className?: string;
};

/**
 * The wordmark is a drawing: always render the SVG, never retype it.
 * Minimum width is 240px (brand book).
 */
export function Logo({ tone = 'auto', className }: LogoProps) {
  const base = cn('h-auto w-60', className);
  return (
    <>
      {tone !== 'dark' && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src="/brand/logotipo-claro.svg"
          alt={BRAND_NAME}
          width={880}
          height={209}
          className={cn(base, tone === 'auto' && 'hidden dark:block')}
        />
      )}
      {tone !== 'light' && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src="/brand/logotipo-escuro.svg"
          alt={BRAND_NAME}
          width={880}
          height={209}
          className={cn(base, tone === 'auto' && 'dark:hidden')}
        />
      )}
    </>
  );
}
