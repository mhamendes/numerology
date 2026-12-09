'use client';

import { GlobeIcon } from 'lucide-react';
import { useParams } from 'next/navigation';
import { Locale, useLocale, useTranslations } from 'next-intl';
import { useEffect, useState, useTransition } from 'react';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { usePathname, useRouter } from '@/i18n/navigation';
import { LocalesType, routing } from '@/i18n/routing';
import { cn } from '@/lib/utils';

const icons: Record<LocalesType, string> = {
  'pt-br': '🇧🇷',
  pt: '🇵🇹',
  it: '🇮🇹',
  en: '🇺🇸',
};

/** `compact`: borderless, globe and language code only (header). */
export default function LocaleSwitcher({ compact }: { compact?: boolean }) {
  const t = useTranslations('localeSwitcher');
  const locale = useLocale();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const pathname = usePathname();
  const params = useParams();

  function onSelectChange(language: string) {
    const nextLocale = language as Locale;
    startTransition(() => {
      router.replace(
        // @ts-expect-error -- TypeScript will validate that only known `params`
        // are used in combination with a given `pathname`. Since the two will
        // always match for the current route, we can skip runtime checks.
        { pathname, params },
        { locale: nextLocale },
      );
    });
  }

  const [currentLocale, setCurrentLocale] = useState<string | undefined>(
    undefined,
  );

  useEffect(() => {
    setCurrentLocale(locale);
  }, [locale]);

  return (
    <div className="flex">
      <Select
        disabled={isPending}
        value={currentLocale}
        onValueChange={onSelectChange}
      >
        <SelectTrigger
          aria-label={t('label')}
          className={cn(
            'h-9 w-fit gap-1.5 bg-transparent',
            compact
              ? 'border-0 px-2 font-mono text-label tracking-[0.14em] uppercase shadow-none'
              : 'text-body-sm border-current/30 px-3',
          )}
        >
          <SelectValue
            placeholder={
              <div className="flex items-center gap-2 pr-2">
                <GlobeIcon className="h-4 w-4" />
                {t('label')}
              </div>
            }
          >
            {compact && currentLocale ? (
              <span className="flex items-center gap-1.5">
                <GlobeIcon className="size-4" aria-hidden="true" />
                {currentLocale}
              </span>
            ) : undefined}
          </SelectValue>
        </SelectTrigger>
        <SelectContent className="bg-background">
          {routing.locales.map((cur) => (
            <SelectItem key={cur} value={cur}>
              <div className="flex items-center gap-2">
                <span className="text-body-lg">{icons[cur]}</span>
                {t('locale', { locale: cur.replaceAll('-', '_') })}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
