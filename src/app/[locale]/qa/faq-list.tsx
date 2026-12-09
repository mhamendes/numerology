'use client';

import { SearchIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import React, { useState } from 'react';

import { LeadIn } from '@/components/brand/lead-in';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import { content } from './content';

export function FaqList() {
  const [searchTerm, setSearchTerm] = useState('');
  const t = useTranslations('qa');

  const allQuestions = content.get(t('allQuestions')) ?? [];

  const filteredFaqs = allQuestions.filter(
    (faq) =>
      faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faq.answerList.some((child) =>
        child.toLowerCase().includes(searchTerm.toLowerCase()),
      ) ||
      faq.list?.some((item) =>
        item.toLowerCase().includes(searchTerm.toLowerCase()),
      ) ||
      faq.footer?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="w-full">
      <div className="relative mb-8">
        <SearchIcon className="absolute top-1/2 left-3 -translate-y-1/2 transform text-muted-foreground" />

        <Input
          type="text"
          placeholder={t('searchQuestions')}
          className="pl-10"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <Accordion type="single" collapsible className="w-full">
        {filteredFaqs.map((faq, index) => {
          const { question, answerList, list, footer } = faq;
          if (!question) return null;
          return (
            <AccordionItem
              key={index}
              value={`item-${index}`}
              id={`2jfvm1_${index}`}
            >
              <AccordionTrigger
                className="text-left leading-snug"
                id={`g0188c_${index}`}
              >
                {question}
              </AccordionTrigger>
              <AccordionContent
                className="text-muted-foreground"
                id={`flb237_${index}`}
              >
                <div className="space-y-4 text-body">
                  {answerList?.map((item, idx) => (
                    <p key={`${idx}-answer-${question}`}>{item}</p>
                  ))}
                  {list ? (
                    <ul className="list-disc space-y-2 pl-6">
                      {list.map((item, idx) => (
                        <li key={`${idx}-list-${question}`}>
                          <LeadIn>{item}</LeadIn>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {footer ? <p>{footer}</p> : null}
                </div>
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>

      {filteredFaqs.length === 0 && (
        <div className="py-8 text-center">
          <p className="mb-4 text-muted-foreground">{t('noQuestionsFound')}</p>
          <Button variant="outline" onClick={() => setSearchTerm('')}>
            {t('clearSearch')}
          </Button>
        </div>
      )}

      <div className="border-border mt-12 border-t pt-10">
        <h3 className="mb-4 text-display-sm">{t('stillHaveQuestions')}</h3>
        <p className="mb-6 text-muted-foreground">{t('cantFindAnswer')}</p>
        <Button to="/contact">{t('contactUs')}</Button>
      </div>
    </div>
  );
}
