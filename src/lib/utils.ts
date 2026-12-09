import { type ClassValue, clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// The type scale from globals.css. tailwind-merge has to know these are font
// sizes, otherwise it treats e.g. `text-label` as a colour and drops it when a
// text colour class follows.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [
        {
          text: [
            'display-xl',
            'display-lg',
            'display-md',
            'display-sm',
            'body-lg',
            'body',
            'body-sm',
            'label',
          ],
        },
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function objectKeys<T extends object>(object: T): (keyof T)[] {
  return Object.keys(object) as (keyof T)[];
}

export function objectEntries<T extends object>(object: T) {
  return Object.entries(object) as {
    [K in keyof T]: [K, T[K]];
  }[keyof T][];
}
