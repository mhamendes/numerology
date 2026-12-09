import '@/globals.css';

import { Antonio, IBM_Plex_Mono, Inter } from 'next/font/google';
import { getLocale } from 'next-intl/server';
import { ThemeProvider } from 'next-themes';
import React from 'react';

import FacebookPixelProvider from '@/app/(components)/facebookPixel';
import { OpticalAlign } from '@/components/brand/optical-align';
import { Toaster } from '@/components/ui/toaster';

// Free fallbacks named in the brand book for Söhne Schmal / Söhne / Söhne Mono.
const antonio = Antonio({
  subsets: ['latin', 'latin-ext'],
  weight: ['300', '400'],
  variable: '--font-antonio',
  display: 'swap',
});
const inter = Inter({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-inter',
  display: 'swap',
});
const plexMono = IBM_Plex_Mono({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500'],
  variable: '--font-plex-mono',
  display: 'swap',
});

export default async function Layout({ children }: LayoutProps<'/'>) {
  const locale = await getLocale();

  return (
    <html
      lang={locale}
      className={`${antonio.variable} ${inter.variable} ${plexMono.variable}`}
      suppressHydrationWarning
    >
      <body>
        <ThemeProvider attribute="class" defaultTheme="dark">
          <FacebookPixelProvider>{children}</FacebookPixelProvider>
          <Toaster />
          <OpticalAlign />
        </ThemeProvider>
      </body>
    </html>
  );
}
