'use client';

import { useTranslations } from 'next-intl';
import React from 'react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

import { useBooking } from './context';

export default function ServiceSelection() {
  const tServices = useTranslations('services');
  const { selectedProduct, handleProductSelection, products } = useBooking();

  return (
    <div className="flex flex-col gap-3">
      {products.map((product, index) => (
        <Card
          key={product.id}
          className={cn(
            'hover:border-brand cursor-pointer transition-colors',
            selectedProduct?.id === product.id
              ? 'border-brand ring-ring ring-1'
              : 'border-border',
          )}
          onClick={() => handleProductSelection(product.id)}
          id={`nzi12j_${index}`}
        >
          <CardHeader className="p-5 pb-2" id={`wl3b9m_${index}`}>
            <CardTitle
              className="subhead flex items-start justify-between gap-6"
              id={`yeps0e_${index}`}
            >
              <span id={`sbhdks_${index}`} className="w-1/2">
                {product.title}
              </span>
              <div className="flex flex-col items-end">
                {product.maxInstallments && product.installmentsPrice ? (
                  <div className="flex flex-col">
                    <span className="items-baseline text-end text-body-sm font-normal text-muted-foreground">
                      {tServices.rich('installmentPrice', {
                        installmentsPrice: product.installmentsPrice,
                        maxInstallments: product.maxInstallments,
                        big: (chunks) => (
                          <span className="text-body font-semibold text-brand">
                            {chunks}
                          </span>
                        ),
                      })}
                    </span>
                    <span className="text-end text-body-sm font-normal text-muted-foreground">
                      {tServices('fullPrice', {
                        price: product.price,
                      })}
                    </span>
                  </div>
                ) : (
                  <span className="text-body font-semibold text-brand">
                    {product.price}
                  </span>
                )}
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5 pt-0" id={`2sac82_${index}`}>
            <p
              className="text-muted-foreground text-body-sm"
              id={`qht1gy_${index}`}
            >
              {product.description}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
