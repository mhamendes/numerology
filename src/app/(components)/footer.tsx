'use client';

import { FacebookIcon, InstagramIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import React from 'react';

import { Logo } from '@/components/brand/logo';
import { Link } from '@/i18n/navigation';
import {
  BRAND_FACEBOOK_PAGE,
  BRAND_INSTAGRAM_PAGE,
  BRAND_NAME,
  CONTACT_EMAIL,
  CURRENT_YEAR,
  JOINED_BRAND_ADDRESS,
  PHONE_NUMBER,
} from '@/lib/constants';

import CurrencySwitcher from './currency/switcher';
import LocaleSwitcher from './locale-switcher';
import { ThemeToggle } from './theme-toggle';

const LINK = 'hover:text-foreground transition-colors';

/**
 * Footer: a social and preferences row, small link columns on columns 1–6,
 * footnotes in small type on columns 8–12, then the wordmark at full width.
 */
export function Footer() {
  const t = useTranslations('footer');
  const tLifeMap = useTranslations('lifeMap');
  const tNumbers = useTranslations('numbers');

  const columns = [
    {
      title: t('quickLinks'),
      links: [
        { href: '/services', label: t('services') },
        { href: '/life-map', label: tNumbers('label') },
        { href: '/about', label: t('about') },
        { href: '/testimonials', label: t('whatClientsSay') },
      ],
    },
    {
      title: t('resources'),
      links: [
        { href: '/qa', label: t('faqs') },
        { href: '/contact', label: t('contact') },
        { href: '/booking', label: t('bookReading') },
      ],
    },
  ] as const;

  return (
    <footer className="theme-ink border-border text-body-sm border-t">
      <div className="wrap">
        <div className="border-border flex flex-wrap items-center justify-between gap-4 border-b py-4">
          <div className="flex items-center gap-5">
            <span>{t('followUs')}</span>
            <a
              href={BRAND_INSTAGRAM_PAGE}
              aria-label="Instagram"
              className={LINK}
            >
              <InstagramIcon className="size-5" />
            </a>
            <a
              href={BRAND_FACEBOOK_PAGE}
              aria-label="Facebook"
              className={LINK}
            >
              <FacebookIcon className="size-5" />
            </a>
          </div>
          <div className="-mr-2 flex items-center gap-1">
            <CurrencySwitcher compact />
            <LocaleSwitcher compact />
            <ThemeToggle />
          </div>
        </div>

        <div className="grid-12 gap-y-10 py-10 md:py-12">
          <div className="col-span-full grid grid-cols-2 gap-x-(--grid-gap) gap-y-8 sm:grid-cols-3 lg:col-span-6">
            {columns.map((column) => (
              <div key={column.title}>
                <h4 className="text-body-sm mb-4">
                  <strong>{column.title}</strong>
                </h4>
                <ul className="text-muted-foreground space-y-2">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className={LINK}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div>
              <h4 className="text-body-sm mb-4">
                <strong>{t('contact')}</strong>
              </h4>
              <ul className="text-muted-foreground space-y-2">
                <li>
                  <a href={`mailto:${CONTACT_EMAIL}`} className={LINK}>
                    {CONTACT_EMAIL}
                  </a>
                </li>
                <li>
                  <a href={`tel:${PHONE_NUMBER}`} className={LINK}>
                    {PHONE_NUMBER}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Footnotes */}
          <div className="text-muted-foreground col-span-full space-y-4 lg:col-span-5 lg:col-start-8">
            <p>{t('unlockingSecrets')}</p>
            <p>{tLifeMap('deliveryNotice')}.</p>
            <p>{JOINED_BRAND_ADDRESS}</p>
            <p>
              &copy; {CURRENT_YEAR} {BRAND_NAME}. {t('allRightsReserved')}
            </p>
          </div>
        </div>

        <Logo tone="light" className="w-full pb-8 md:pb-12" />
      </div>
    </footer>
  );
}
