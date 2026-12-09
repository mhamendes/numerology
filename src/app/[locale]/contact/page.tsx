'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { CheckIcon, MailIcon, MapPinIcon, PhoneIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { sendEmail } from '@/actions/email/sendEmail';
import { Band, PageShell } from '@/components/brand/page-shell';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { DEFAULT_LOCALE } from '@/i18n/routing';
import {
  CONTACT_EMAIL,
  JOINED_BRAND_ADDRESS,
  PHONE_NUMBER,
} from '@/lib/constants';

export default function Contact() {
  const t = useTranslations('contactUs');
  const [isLoading, setIsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const FormSchema = z.object({
    email: z.string().email({ message: t('emailError') }),
    fullName: z.string().min(2, { message: t('requiredMessage') }),
    subject: z.string().min(2, { message: t('requiredMessage') }),
    message: z.string().min(2, { message: t('requiredMessage') }),
  });

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
  });

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    'server-only';
    if (isLoading) return;

    setIsLoading(true);
    try {
      await sendEmail({
        to: 'contact@drcosmicnumber.com',
        subject: data.subject,
        fullName: data.fullName,
        html: data.message,
        type: 'contact',
        locale: DEFAULT_LOCALE,
      });
      setIsModalOpen(true);
    } catch (error) {
      console.error(error);
      toast.error(t('error.somethingWentWrong'));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <PageShell
      title={t('contactUs')}
      lead={t('contactDescription')}
      image="16-orientacao"
      bare
    >
      <Band>
        <div className="grid-12 gap-y-14">
          <div className="col-span-full lg:col-span-5">
            <h2 className="mb-8 text-display-sm">{t('sendMessage')}</h2>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
              >
                <FormField
                  control={form.control}
                  name="fullName"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>{t('yourName')}</FormLabel>
                      <FormControl>
                        <Input placeholder={t('enterYourName')} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>{t('emailAddress')}</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder={t('enterYourEmail')}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="subject"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>{t('subject')}</FormLabel>
                      <FormControl>
                        <Input
                          placeholder={t('whatIsYourMessageAbout')}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>{t('message')}</FormLabel>
                      <FormControl>
                        <Textarea
                          className="mb-1"
                          placeholder={t('enterYourMessage')}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" isLoading={isLoading} className="w-full">
                  {t('sendMessageBtn')}
                </Button>
              </form>
            </Form>
          </div>

          <div className="col-span-full lg:col-span-6 lg:col-start-7">
            <h2 className="mb-8 text-display-sm">{t('contactInformation')}</h2>
            <ul className="flex flex-col gap-8">
              {[
                {
                  icon: MailIcon,
                  label: t('emailUs'),
                  value: CONTACT_EMAIL,
                  note: t('emailResponse'),
                },
                {
                  icon: PhoneIcon,
                  label: t('callUs'),
                  value: PHONE_NUMBER,
                  note: t('callHours'),
                },
                {
                  icon: MapPinIcon,
                  label: t('visitUs'),
                  value: JOINED_BRAND_ADDRESS,
                  note: t('byAppointment'),
                },
              ].map((item) => (
                <li key={item.label} className="border-brand border-t-2 pt-6">
                  <p className="label mb-3 flex items-center gap-2">
                    <item.icon className="size-4" aria-hidden="true" />
                    {item.label}
                  </p>
                  <p className="subhead">{item.value}</p>
                  <p className="text-muted-foreground text-body-sm mt-2">
                    {item.note}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Band>
      <SuccessModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </PageShell>
  );
}

type SuccessModalProps = {
  isOpen: boolean;
  onClose: () => void;
};
function SuccessModal({ isOpen, onClose }: SuccessModalProps) {
  const t = useTranslations('contactUs');

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CheckIcon className="h-8 w-8 text-brand" />
            {t('success.title')}
          </DialogTitle>
          <DialogDescription>
            <div className="flex flex-col gap-2">
              <p className="mb-6 text-muted-foreground">
                {t('success.description')}
              </p>
              <Button onClick={onClose} className="w-full">
                {t('success.closebutton')}
              </Button>
            </div>
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
