import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import React from 'react';

import { Footer } from '(components)/footer';
import { Header } from '(components)/header';
import { getCurrency } from '@/actions/changeCurrency';
import { getProducts } from '@/actions/eduzz/getProducts';
import { CurrencyProvider } from '@/app/(components)/currency/provider';
import { LifeMapBuyBar } from '@/components/brand/life-map-offer';
import { routing } from '@/i18n/routing';

import { BookingProvider } from './booking/(components)/context';

export async function generateMetadata() {
  const t = await getTranslations('metadata');

  return {
    title: t('title'),
    description: t('description'),
  };
}

export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const messages = await getMessages();
  const products = await getProducts(locale);
  const currency = await getCurrency();

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  return (
    <NextIntlClientProvider messages={messages}>
      <BookingProvider products={products}>
        <CurrencyProvider baseCurrency={currency}>
          <div className="flex min-h-screen flex-col">
            <Header />
            <main className="flex grow flex-col">{children}</main>
            <Footer />
            <LifeMapBuyBar />
          </div>
        </CurrencyProvider>
      </BookingProvider>
    </NextIntlClientProvider>
  );
}
