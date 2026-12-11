'use client';

import { CircleDollarSignIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

import { useCurrency } from './provider';

const Currencies = [
  {
    label: 'USD',
    value: 'usd',
    icon: '🇺🇸',
  },
  {
    label: 'EUR',
    value: 'eur',
    icon: '🇪🇺',
  },
  {
    label: 'BRL',
    value: 'brl',
    icon: '🇧🇷',
  },
];

/** `compact`: borderless, currency code only (header). */
export default function CurrencySwitcher({ compact }: { compact?: boolean }) {
  const t = useTranslations('currencySwitcher');
  const { updateCurrency, currency, isPending } = useCurrency();

  const [currentCurrency, setCurrentCurrency] = useState<string | undefined>(
    undefined,
  );

  useEffect(() => {
    setCurrentCurrency(currency);
  }, [currency]);

  return (
    <div className="flex">
      <Select
        disabled={isPending}
        value={currentCurrency}
        onValueChange={updateCurrency}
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
                <CircleDollarSignIcon className="h-4 w-4" />
                {t('label')}
              </div>
            }
          >
            {compact && currentCurrency ? currentCurrency : undefined}
          </SelectValue>
        </SelectTrigger>
        <SelectContent className="bg-background">
          {Currencies.map((currency) => (
            <SelectItem key={currency.label} value={currency.value}>
              <div className="flex items-center gap-2">
                <span className="text-body-lg">{currency.icon}</span>
                {currency.label}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
