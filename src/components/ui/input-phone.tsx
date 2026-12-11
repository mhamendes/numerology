'use client';

import 'react-international-phone/style.css';

import React from 'react';
import { PhoneInput as ReactInternationalPhoneInput } from 'react-international-phone';

import { cn } from '@/lib/utils';

const PhoneInput = ({
  className,
  ...props
}: React.ComponentProps<typeof ReactInternationalPhoneInput>) => {
  return (
    <ReactInternationalPhoneInput
      inputClassName={cn(
        'border-input text-foreground placeholder:text-muted-foreground focus-visible:ring-ring flex h-12 w-full rounded-md border px-4 py-2 text-body transition-colors focus-visible:ring-1 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    />
  );
};

export { PhoneInput };
