'use client';

import { MenuIcon, XIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import React, { useEffect, useState } from 'react';

import { Logo } from '@/components/brand/logo';
import { Button } from '@/components/ui/button';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

import CurrencySwitcher from './currency/switcher';
import LocaleSwitcher from './locale-switcher';
import { ThemeToggle } from './theme-toggle';

const NAV = [
  { href: '/services', key: 'services' },
  { href: '/about', key: 'about' },
  { href: '/contact', key: 'contact' },
  { href: '/qa', key: 'qa' },
] as const;

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const t = useTranslations('header');
  const pathname = usePathname();

  // On the home page the header floats over the hero frieze until the page scrolls.
  const isHome = pathname === '/';
  const isOverHero = isHome && !isScrolled && !isMenuOpen;

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header
      className={cn(
        'top-0 z-50 w-full border-b transition-colors duration-300',
        isHome ? 'fixed inset-x-0' : 'sticky',
        isOverHero
          ? 'border-transparent bg-transparent text-white'
          : 'border-border bg-background text-foreground',
      )}
    >
      <div className="wrap flex h-[4.5rem] items-center justify-between gap-x-(--grid-gap) xl:grid xl:grid-cols-12">
        <Link href="/" className="shrink-0 xl:col-span-3" onClick={closeMenu}>
          <Logo tone={isOverHero ? 'light' : 'auto'} />
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center justify-between gap-6 xl:col-span-9 xl:flex">
          <div className="flex items-center gap-8">
            {NAV.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                aria-current={pathname === item.href ? 'page' : undefined}
                className="font-mono text-label tracking-[0.14em] uppercase underline-offset-8 hover:underline aria-[current=page]:underline"
              >
                {t(item.key)}
              </Link>
            ))}
          </div>
          <div className="flex items-center gap-1">
            <CurrencySwitcher compact />
            <LocaleSwitcher compact />
            <Button
              to="/booking"
              size="sm"
              className={cn(
                'ml-3 whitespace-nowrap',
                isOverHero && 'text-ink hover:bg-ivory bg-white',
              )}
            >
              {t('bookReading')}
            </Button>
          </div>
        </nav>

        {/* Mobile menu button */}
        <Button
          variant="ghost"
          size="icon"
          className="xl:hidden"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-expanded={isMenuOpen}
          aria-label="Menu"
        >
          {isMenuOpen ? (
            <XIcon className="size-6" />
          ) : (
            <MenuIcon className="size-6" />
          )}
        </Button>
      </div>

      {/* Mobile navigation */}
      {isMenuOpen && (
        <div className="border-border bg-background absolute inset-x-0 top-full border-b xl:hidden">
          <nav className="flex flex-col gap-1 px-5 py-6 md:px-10">
            {NAV.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                aria-current={pathname === item.href ? 'page' : undefined}
                className="py-3 font-mono text-body-sm tracking-[0.14em] uppercase underline-offset-8 aria-[current=page]:underline"
                onClick={closeMenu}
              >
                {t(item.key)}
              </Link>
            ))}
            <Button className="mt-4 w-full" to="/booking" onClick={closeMenu}>
              {t('bookReading')}
            </Button>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <CurrencySwitcher />
              <LocaleSwitcher />
              <ThemeToggle />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
