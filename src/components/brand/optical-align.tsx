'use client';

import { useEffect } from 'react';

/** Display text at or above this size gets its left edge optically aligned. */
const MIN_FONT_SIZE = 24;
const SELECTOR = 'h1, h2, h3, .font-display, [data-optical]';

/**
 * Optical left alignment for display type.
 *
 * A glyph's left side bearing grows with the font size, so a very large word
 * looks indented next to the smaller text set on the same margin. This measures
 * the bearing of the first glyph of each display element and pulls the element
 * left by that amount, so the ink of every size starts on the same vertical line.
 *
 * Mark an inner element with `data-optical` when a heading is split into lines
 * of different sizes; the heading itself is then skipped.
 */
/**
 * Left side bearings of Söhne Schmal, as a fraction of the font size, read from
 * the font files (hmtx table). Using the font's own numbers keeps the result
 * identical in every browser; canvas text metrics are only the fallback.
 */
const SCHMAL_BEARINGS = {
  light:
    '0:28 1:8 2:12 3:18 4:10 5:24 6:28 7:10 8:22 9:24 A:10 B:34 C:28 D:34 E:35 F:35 G:28 H:34 I:35 J:20 K:32 L:35 M:34 N:34 O:28 P:34 Q:28 R:34 S:24 T:5 U:30 V:10 W:10 X:10 Y:5 Z:15 Á:10 À:10 Â:10 Ã:10 É:35 Ê:35 Í:17 Ó:28 Ô:28 Õ:28 Ú:30 Ç:28',
  regular:
    '0:25 1:3 2:15 3:19 4:10 5:21 6:25 7:10 8:21 9:21 A:7 B:31 C:25 D:31 E:32 F:32 G:25 H:31 I:32 J:17 K:29 L:32 M:31 N:31 O:25 P:31 Q:25 R:31 S:22 T:8 U:26 V:7 W:7 X:4 Y:5 Z:17 Á:7 À:7 Â:7 Ã:7 É:32 Ê:32 Í:32 Ó:25 Ô:25 Õ:25 Ú:26 Ç:25',
};

const bearingTables = Object.fromEntries(
  Object.entries(SCHMAL_BEARINGS).map(([cut, list]) => [
    cut,
    Object.fromEntries(
      list.split(' ').map((pair) => {
        const [character, value] = pair.split(':');
        return [character, Number(value) / 1000];
      }),
    ),
  ]),
) as Record<keyof typeof SCHMAL_BEARINGS, Record<string, number>>;

/** Side bearing of a Söhne Schmal glyph in em, or null when unknown. */
export function schmalBearing(character: string, fontWeight: number) {
  const table = fontWeight < 350 ? bearingTables.light : bearingTables.regular;
  return table[character] ?? null;
}

export function OpticalAlign() {
  useEffect(() => {
    const context = document.createElement('canvas').getContext('2d');
    if (!context) return;

    const firstCharacter = (element: Element) => {
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.textContent?.trim();
        if (text) return Array.from(text)[0];
      }
      return null;
    };

    const align = () => {
      document.querySelectorAll<HTMLElement>(SELECTOR).forEach((element) => {
        const reset = () => {
          if (element.dataset.opticalShift) {
            element.style.marginLeft = '';
            delete element.dataset.opticalShift;
          }
        };

        // A heading split into marked lines is aligned line by line instead.
        if (element.querySelector('[data-optical]')) return reset();

        const style = getComputedStyle(element);
        const fontSize = parseFloat(style.fontSize);
        const isLeftAligned = ['left', 'start'].includes(style.textAlign);
        // Only the first item of a row sits on the margin (e.g. not a title after an icon).
        const parent = element.parentElement;
        const parentStyle = parent ? getComputedStyle(parent) : null;
        const isAfterSibling =
          !!element.previousElementSibling &&
          !!parentStyle?.display.includes('flex') &&
          parentStyle.flexDirection.startsWith('row');
        // Never override a margin that the layout itself sets.
        const hasOwnMargin =
          !element.dataset.opticalShift && parseFloat(style.marginLeft) !== 0;

        if (
          fontSize < MIN_FONT_SIZE ||
          !isLeftAligned ||
          isAfterSibling ||
          hasOwnMargin
        ) {
          return reset();
        }

        let character = firstCharacter(element);
        if (!character) return reset();
        if (style.textTransform === 'uppercase') {
          character = character.toLocaleUpperCase();
        }

        const font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        const isSchmal =
          /^["']?Söhne Schmal/.test(style.fontFamily) &&
          (document.fonts?.check(font) ?? false);
        const known = isSchmal
          ? schmalBearing(character, Number(style.fontWeight))
          : null;
        let shift: number;
        if (known !== null) {
          shift = -known * fontSize;
        } else {
          context.font = font;
          // Negative when the ink starts to the right of the origin.
          shift = context.measureText(character).actualBoundingBoxLeft;
        }
        const value = `${shift.toFixed(2)}px`;
        if (element.dataset.opticalShift !== value) {
          element.dataset.opticalShift = value;
          element.style.marginLeft = value;
        }
      });
    };

    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(align, 60);
    };

    align();
    document.fonts?.ready.then(schedule);
    document.fonts?.addEventListener?.('loadingdone', schedule);
    window.addEventListener('resize', schedule);
    window.addEventListener('optical:refresh', schedule);
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      clearTimeout(timer);
      observer.disconnect();
      document.fonts?.removeEventListener?.('loadingdone', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('optical:refresh', schedule);
    };
  }, []);

  return null;
}
