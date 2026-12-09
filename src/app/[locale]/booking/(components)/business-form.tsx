'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import React from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { CardContent } from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { useBooking } from './context';

export default function BusinessForm() {
  const t = useTranslations('form');
  const { onSubmit, handleBack, isLoading, prefilledData } = useBooking();

  const FormSchema = z.object({
    businessName: z.string().min(2, {
      message: t('businessName.errorMessage'),
    }),
    businessType: z.string().min(2, {
      message: t('businessType.errorMessage'),
    }),
    email: z.string().email({ message: t('email.errorMessage') }),
  });

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      businessName: prefilledData?.businessName ?? undefined,
      businessType: prefilledData?.businessType ?? undefined,
      email: prefilledData?.email ?? undefined,
    },
  });

  return (
    <CardContent>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>{t('email.label')}</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder={t('email.placeholder')}
                    {...field}
                  />
                </FormControl>
                <FormDescription>{t('email.description')}</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="mt-6 border-t border-border pt-6">
            <h3 className="mb-4 text-body-lg font-medium text-foreground">
              {t('businessInformation')}
            </h3>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <FormField
                control={form.control}
                name="businessName"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>{t('businessName.label')}</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t('businessName.placeholder')}
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      {t('businessName.description')}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="businessType"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>{t('businessType.label')}</FormLabel>
                    <FormControl>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <SelectTrigger className="border-border focus:ring-ring">
                          <SelectValue
                            placeholder={t('businessType.placeholder')}
                          />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="startup">
                            {t('businessType.startup')}
                          </SelectItem>
                          <SelectItem value="small">
                            {t('businessType.smallBusiness')}
                          </SelectItem>
                          <SelectItem value="medium">
                            {t('businessType.mediumEnterprise')}
                          </SelectItem>
                          <SelectItem value="large">
                            {t('businessType.largeCorporation')}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormDescription>
                      {t('businessType.description')}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          <div className="flex justify-between pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleBack}
              className="border-brand text-brand hover:bg-accent"
            >
              {t('back')}
            </Button>
            <Button isLoading={isLoading} type="submit">
              {t('continueToPayment')}
            </Button>
          </div>
        </form>
      </Form>
    </CardContent>
  );
}
