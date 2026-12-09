import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import React from 'react';

import { HeroSection } from '(components)/hero-section';
import { HeroSectionForm } from '(components)/hero-section-form';
import { ServicesSection } from '(components)/services-section';
import { FaqList } from '@/app/[locale]/qa/faq-list';
import { TestimonialList } from '@/app/[locale]/testimonials/testimonial-list';
import {
  LifeMapBuyButton,
  LifeMapPrice,
} from '@/components/brand/life-map-offer';
import { NumbersCarousel } from '@/components/brand/numbers-carousel';
import { SectionHeading } from '@/components/brand/section-heading';
import { Button } from '@/components/ui/button';

const SECTION = 'wrap py-16 md:py-28';

export default async function Home() {
  const t = await getTranslations('home');
  const tHero = await getTranslations('hero');
  const tHeader = await getTranslations('header');
  const tQa = await getTranslations('qa');
  const tTestimonials = await getTranslations('testimonials');
  const tNumbers = await getTranslations('numbers');

  return (
    <div className="w-full">
      <HeroSection />

      {/* The 16 numbers */}
      <section className="theme-ivory">
        <div className="py-16 md:py-28">
          <div className="wrap">
            <SectionHeading
              label={tNumbers('label')}
              title={tNumbers('title')}
              lead={t('numerologyDesc')}
            />
          </div>
          <NumbersCarousel />
          <div className="wrap mt-12 flex flex-col gap-(--grid-gap) sm:flex-row">
            <LifeMapBuyButton />
            <Button size="lg" variant="outline" asChild>
              <a href="#birthday-number">{t('calculateYourNumbers')}</a>
            </Button>
          </div>
        </div>
      </section>

      <section className="theme-ink">
        <div className="wrap py-14 lg:py-16">
          <ServicesSection compact />
        </div>
      </section>

      {/* Testimonials */}
      <section className="theme-ivory">
        <div className={SECTION}>
          <SectionHeading
            title={tTestimonials('whatClientsSay')}
            lead={tTestimonials('testimonialsDescription')}
          />
          <TestimonialList />
        </div>
      </section>

      {/* Free Birthday Number */}
      <section id="birthday-number" className="theme-ink scroll-mt-20">
        <div className={`${SECTION} grid-12 gap-y-10`}>
          <SectionHeading
            layout="stack"
            className="col-span-full lg:col-span-5"
            title={tHero('calculateLifePath')}
            label={
              <span className="bg-primary text-primary-foreground inline-block px-3 py-1.5">
                {tHero('freeLabel')}
              </span>
            }
            lead={tHero('discoverDestiny')}
          />
          <div className="col-span-full lg:col-span-6 lg:col-start-7">
            <HeroSectionForm />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="theme-ivory">
        <div className={`${SECTION} grid-12 gap-y-10`}>
          <SectionHeading
            layout="stack"
            className="col-span-full lg:col-span-5"
            label={tHeader('qa')}
            title={tQa('frequentlyAskedQuestions')}
            lead={tQa('qaDescription')}
          />
          <div className="col-span-full lg:col-span-6 lg:col-start-7">
            <FaqList />
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className="bg-ink relative isolate flex min-h-[min(100svh,62rem)] items-end overflow-hidden text-white">
        <Image
          src="/brand/img/fecho.jpg"
          alt=""
          fill
          sizes="100vw"
          className="-z-20 object-cover object-[50%_18%]"
        />
        <div
          className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(11,10,8,0.86)_0%,rgba(11,10,8,0.55)_40%,rgba(11,10,8,0.1)_75%)]"
          aria-hidden="true"
        />
        <div className="wrap pt-40 pb-8 md:pb-14">
          <div className="grid-12">
            <h2 className="col-span-full text-display-lg [text-shadow:0_0_50px_#000] lg:col-span-9">
              {t('beginJourney')}
            </h2>
          </div>
          <div className="grid-12 mt-6 gap-y-8 border-t border-white/35 pt-6 md:mt-8 md:pt-8">
            <p className="col-span-full text-body-lg [text-shadow:0_0_50px_#000] lg:col-span-5">
              {t('unlockHiddenMeanings')}
            </p>
            <div className="col-span-full flex flex-col gap-4 lg:col-span-3 lg:col-start-7">
              <LifeMapBuyButton className="text-ink hover:bg-ivory w-full bg-white" />
              <LifeMapPrice className="[text-shadow:0_0_30px_#000]" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
