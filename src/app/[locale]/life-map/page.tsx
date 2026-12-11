'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { useBooking } from '@/app/[locale]/booking/(components)/context';
import { FaqList } from '@/app/[locale]/qa/faq-list';
import {
  LifeMapBuyButton,
  LifeMapPrice,
} from '@/components/brand/life-map-offer';
import { NumbersCarousel } from '@/components/brand/numbers-carousel';
import { Band, PageShell } from '@/components/brand/page-shell';
import { SectionHeading } from '@/components/brand/section-heading';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DateInput } from '@/components/ui/date-input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useRouter } from '@/i18n/navigation';

export default function LifeMap() {
  const t = useTranslations('lifeMap');
  const tForm = useTranslations('form');
  const tServices = useTranslations('services');
  const tNumbers = useTranslations('numbers');
  const tHeader = useTranslations('header');
  const tQa = useTranslations('qa');
  const {
    products,
    isLoading,
    onSubmit: onBookingSubmit,
    handleProductSelection,
  } = useBooking();
  const router = useRouter();
  const lifeMapProduct = products.find((product) => product.id === 'life-map');

  const FormSchema = z.object({
    fullName: z.string().min(2, {
      message: tForm('name.errorMessage'),
    }),
    birthday: z.date({
      error: (issue) => {
        if (issue.input === undefined) {
          return tForm('birthday.errorMessage');
        }
        if (issue.code === 'invalid_type') {
          return tForm('birthday.invalidMessage');
        }
        return tForm('birthday.errorMessage');
      },
    }),
    email: z.string().email({ message: tForm('email.errorMessage') }),
  });

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
  });

  const onSubmit = (data: z.infer<typeof FormSchema>) => {
    onBookingSubmit(data);
  };

  useEffect(() => {
    if (lifeMapProduct) {
      handleProductSelection(lifeMapProduct.id);
    }
  }, [handleProductSelection, lifeMapProduct]);

  useEffect(() => {
    if (!lifeMapProduct) {
      router.push('/');
    }
  }, [lifeMapProduct, router]);

  if (!lifeMapProduct) {
    return null;
  }

  return (
    <PageShell
      title={t('yourLifeMap')}
      lead={t('lifeMapPageDescription')}
      image="capa"
      bare
      actions={
        <>
          <LifeMapBuyButton href="#buy" className="self-start" />
          <LifeMapPrice className="text-muted-foreground" />
        </>
      }
    >
      <Band>
        <div className="grid-12 gap-y-8">
          <div className="col-span-full flex flex-col items-start gap-5 lg:col-span-5">
            <span className="macron" aria-hidden="true" />
            <h2>{t('lifeMap')}</h2>
          </div>
          <p className="text-muted-foreground text-body-lg col-span-full lg:col-span-6 lg:col-start-7">
            {t.rich('lifeMapDescription', {
              br: () => <br />,
            })}
          </p>
        </div>
      </Band>

      <Band tone="ink" bleed>
        <div className="wrap">
          <SectionHeading
            label={tNumbers('label')}
            title={t('whatsIncluded')}
            lead={tNumbers('lead')}
          />
        </div>
        <NumbersCarousel />
      </Band>

      <Band id="buy">
        <div className="grid-12 gap-y-10">
          <div className="col-span-full flex flex-col items-start gap-5 lg:col-span-5">
            <span className="macron" aria-hidden="true" />
            <h2>{t('getLifeMapTitle')}</h2>
            <p className="text-muted-foreground text-body-lg">
              {t('lifeMapPageDescription')}
            </p>
          </div>
          <div className="col-span-full lg:col-span-6 lg:col-start-7">
            <Card>
              <CardContent>
                <Form {...form}>
                  <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-6"
                  >
                    <div className="flex flex-col gap-4">
                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem className="flex flex-col">
                            <FormLabel>{tForm('email.label')}</FormLabel>
                            <FormControl>
                              <Input
                                type="email"
                                placeholder={tForm('email.placeholder')}
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="fullName"
                        render={({ field }) => (
                          <FormItem className="flex flex-col">
                            <FormLabel>{tForm('name.label')}</FormLabel>
                            <FormControl>
                              <Input
                                placeholder={tForm('name.placeholder')}
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="birthday"
                        render={({ field }) => (
                          <FormItem className="flex flex-col">
                            <FormLabel>{tForm('birthday.label')}</FormLabel>
                            <DateInput
                              onSelect={field.onChange}
                              setError={form.setError}
                              clearError={form.clearErrors}
                            />
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <div>
                      <div className="mb-2 flex flex-col sm:flex-row sm:items-baseline">
                        <div className="flex flex-col">
                          {lifeMapProduct.maxInstallments &&
                          lifeMapProduct.installmentsPrice ? (
                            <div className="flex flex-col">
                              <span className="items-baseline font-normal text-muted-foreground">
                                {tServices.rich('installmentPrice', {
                                  installmentsPrice:
                                    lifeMapProduct.installmentsPrice,
                                  maxInstallments:
                                    lifeMapProduct.maxInstallments,
                                  big: (chunks) => (
                                    <span className="font-display text-display-sm font-normal text-foreground">
                                      {chunks}
                                    </span>
                                  ),
                                })}
                              </span>
                              <span className="text-muted-foreground">
                                {tServices('fullPrice', {
                                  price: lifeMapProduct.price,
                                })}
                              </span>
                            </div>
                          ) : (
                            <span className="font-display text-display-sm font-normal text-foreground">
                              {lifeMapProduct.price}
                            </span>
                          )}
                        </div>
                      </div>
                      <p className="text-body-sm text-brand">
                        {t('deliveryNotice')}
                      </p>
                    </div>
                    <Button
                      type="submit"
                      className="w-full"
                      isLoading={isLoading}
                    >
                      {t('continueToPayment')}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>
        </div>
      </Band>

      <Band tone="ivory">
        <div className="grid-12 gap-y-10">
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
      </Band>
    </PageShell>
  );
}
