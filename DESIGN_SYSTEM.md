# Design system

Rules for the DR COSMIC° NUMBĒR° 1 site. The tokens live in
[`src/globals.css`](src/globals.css); this file explains how to use them.
When a design needs something that is not here, add it here first.

## 1. Colour

Two surfaces, both from the brand book. Components never use raw colours,
only the semantic tokens, so they work on either surface.

| Brand colour | Value     | Token (Tailwind) |
| ------------ | --------- | ---------------- |
| Ink          | `#0B0A08` | `ink`            |
| Ivory        | `#EFE7D6` | `ivory`          |
| Sand         | `#C4A87A` | `sand`           |
| Light gold   | `#D9BF8F` | `gold`           |
| Bronze       | `#786232` | `bronze`         |
| Plum         | `#2B1012` | `plum`           |

| Semantic token     | On ivory (light) | On ink (dark) | Use                                |
| ------------------ | ---------------- | ------------- | ---------------------------------- |
| `background`       | `#EFE7D6`        | `#0B0A08`     | Page / band surface                |
| `foreground`       | `#0B0A08`        | `#EFE7D6`     | Titles, primary text, field values |
| `muted-foreground` | `#4E4636`        | `#B9AE98`     | Supporting text, help text         |
| `brand`            | `#6B5527`        | `#D9BF8F`     | Labels, icons, small accents       |
| `primary`          | `#0B0A08`        | `#D9BF8F`     | Filled button                      |
| `card`             | `#F6F1E6`        | `#14120E`     | Cards, form panels                 |
| `border`           | `#CFC4AB`        | `#4A4234`     | Dividers, card borders             |
| `input`            | `#B9AD92`        | `#4A4234`     | Field borders                      |
| `ring`             | `#786232`        | `#C4A87A`     | Focus ring                         |

Rules

- Wrap a band in `theme-ivory` or `theme-ink` to force a surface regardless of
  the visitor's theme. The home page alternates them.
- White text is only allowed over an image with the ink gradient on top.
- Never put bronze on ink or sand over an image.
- The gold gradient (`--gold-gradient`) is for backgrounds and the price seal,
  never for text.

## 2. Typography

### Families

| Role    | Family       | Cut(s) in use     | Tailwind       |
| ------- | ------------ | ----------------- | -------------- |
| Display | Söhne Schmal | Buch, Extraleicht | `font-display` |
| Text    | Söhne        | Buch              | `font-sans`    |
| Label   | Söhne Mono   | Buch              | `font-mono`    |

The Söhne files are licensed (Klim) and are not committed. Put them in
`public/fonts/sohne/`; without them the stacks fall back to Antonio, Inter and
IBM Plex Mono.

### Scale

Eight sizes, no others. Arbitrary sizes (`text-[…]`) are not allowed, and
Tailwind's default names are aliased onto this scale (`text-xs` → label,
`text-sm` → body-sm, `text-base` → body, `text-lg`/`text-xl` → body-lg) so
library components cannot add new ones.

| Token             | Size                          | Line height | Family  | Use                                                |
| ----------------- | ----------------------------- | ----------- | ------- | -------------------------------------------------- |
| `text-display-xl` | fitted to width (hero only)   | 0.9         | Display | The single hero word                               |
| `text-display-lg` | `clamp(44px, 6.4vw, 104px)`   | 0.9         | Display | Page title (`h1`), closing statement               |
| `text-display-md` | `clamp(36px, 4.4vw, 64px)`    | 1.0         | Display | Section title (`h2`), large price                  |
| `text-display-sm` | `clamp(28px, 2.2vw, 36px)`    | 1.05        | Display | Sub-section title (`h3`), card title, dialog title |
| `text-body-lg`    | 22px                          | 1.35        | Text    | Lead paragraph, FAQ question, `.subhead`, `h4`     |
| `text-body`       | 17px                          | 1.55        | Text    | Default text, field values, answers                |
| `text-body-sm`    | 14px                          | 1.45        | Text    | Field label, help text, error message, fine print  |
| `text-label`      | 13px, `0.14em` tracking, caps | 1.35        | Label   | `.label`, buttons, navigation, tags, card numbers  |

`h1`, `h2` and `h3` get their size from the base layer, so a heading needs no
size class unless it deliberately uses another step.

### Rules from the brand book (Figma, section 5 and 7)

- Titles are Söhne Schmal **Buch**, always uppercase, letter-spacing 0, tight
  leading (85–100%). Only a cover title set in stacked lines takes +10%
  tracking (the hero word is the site's cover title).
- Extraleicht belongs to the logotype. On the site it is used for the hero
  word only; page and section titles are Buch.
- "Texto forte" (`.subhead`): a short heading in Söhne Buch, one step above
  body (22px), in `foreground`, over body text in `muted-foreground`. This is
  the brand's main way to rank text without bold. Use it for card titles in
  text lists (About, Contact).
- Text list cards: 2px `brand` rule on top, 24px padding above the label,
  then `.subhead` and body.
- Painting cards (`.plate`, the brand book's "página de número"): sizes are a
  share of the card width, not steps of the scale: title 17.2% with 85%
  leading (13% for very long names), description 5.2% with 130% leading,
  indented 5.8% and with a soft black shadow. This is the one sanctioned
  exception to the fixed scale.
- Price: the value in Söhne Schmal Buch; currency and conditions smaller, in
  the text face.

### Weight and hierarchy

- Display: **Buch** is the default. **Extraleicht** (`font-extralight`) is only
  for `text-display-xl` and for `text-display-lg` on wide screens. Small
  display text is never Extraleicht.
- Text: only Söhne **Buch** is licensed. Bold (`<strong>`, `<b>`) is set in
  Inter Semibold as a stand-in, in `foreground` colour. Other weight utilities
  (`font-medium`, `font-semibold`) still render as Buch because faux bold is
  off (`font-synthesis: none`).
- Use bold for: the term that opens a list item (`LeadIn`, e.g.
  "**Número de Motivação:** Representa…") and short emphasis inside a
  paragraph. Never for whole paragraphs or display text.
- Otherwise build hierarchy with size (one step of the scale), family, colour
  (`foreground` vs `muted-foreground`) and space, in that order.
- When Söhne Kräftig (500) or Halbfett (600) is licensed: add the file to
  `public/fonts/sohne/`, add its `@font-face`, and point `strong, b` in
  `src/globals.css` back to `var(--font-sans)`.

### Optical alignment

Large display type is pulled left by its first glyph's side bearing so every
size starts on the same vertical line (`OpticalAlign`, applied to `h1`–`h3`
and `.font-display` at 24px and above). The bearings come from the Söhne
Schmal font files, so the result is the same in every browser. When one heading mixes sizes, mark each
line with `data-optical`.

## 3. Grid, space and layout

One container and one 12-column grid for every page. Everything that starts a
line (titles, text, cards, fields, buttons, images) starts on a column line.

| Token           | Mobile | ≥ 768px | ≥ 1024px |
| --------------- | ------ | ------- | -------- |
| `--page-max`    | 1440px | 1440px  | 1440px   |
| `--page-margin` | 20px   | 40px    | 80px     |
| `--grid-gap`    | 16px   | 24px    | 24px     |
| Columns         | 4      | 4       | 12       |

- `.wrap` is the container (max width + side margins). Never set page padding
  by hand.
- `.grid-12` is the grid. Children take `col-span-full` on small screens and
  `lg:col-span-N` on large ones. Gaps between cards use `gap-(--grid-gap)`.
- Allowed spans: 3, 4, 5, 6, 9 and 12. The page divides in **quarters**
  (3 + 3 + 3 + 3), **thirds** (4 + 4 + 4) or **halves** (6 + 6).
- Split layouts always break at column 7: text on columns 1–5 (column 6 left
  empty as air), the other block on columns 7–12. Used by the hero's lead and
  buttons, section headings, the free form, the FAQ, page openers and the
  "custom" block.
- Hero: the four paintings are a `.frieze` whose seams fall on column lines 4,
  7 and 10, so the buttons (3 columns each) sit exactly under the last two
  paintings. The key word always spans all 12 columns; when the screen is too
  short for that size, it is letter-spaced to reach the right edge.
- Header: 72px high. Logo on columns 1–3, navigation from column 4 (≥ 1280px,
  menu button below). Four links, currency and language as plain codes, one
  filled button. Nothing else goes in the header.
- Footer: social and preferences row (currency, language, theme); small link
  columns on columns 1–6 and footnotes in `text-body-sm` on columns 8–12 (column 7 stays empty); the
  wordmark at full width closes the page.
- Booking: no page opener. Title and step list on columns 1–5, the current
  step on columns 7–12, sized to fit one screen; steps enter with
  `animate-step-in` and the progress rule fills as steps complete.
- Full bleed: images and tracks run to the screen edge whenever they sit at the
  end of a row. Inner pages open with `PageShell` (text on columns 1–5, the
  painting from column 7 to the right edge) and are built from full-width
  `Band`s (`tone="ink" | "ivory"`); a `.bleed-track` (the numbers carousel)
  starts on the left margin and runs off the right edge, with items three
  columns wide.
- Band padding: `py-16 md:py-28` on the home page, `py-14 md:py-24` in `Band`.
- Section heading (`SectionHeading`): macron, optional `.label`, title, lead.
  `layout="split"` for full-width bands, `layout="stack"` inside a column.
- A hairline (`border-t`) separates a display title from the text and actions
  that follow it in image bands.
- Radius: 2px everywhere (`--radius`). Circles only for icon holders and steps.
- No drop shadows.

## 4. Form fields

One field style for `Input`, `Textarea`, `Select`, `PhoneInput` and
`DateInput`.

| Property  | Value                                                                              |
| --------- | ---------------------------------------------------------------------------------- |
| Height    | 48px (`h-12`); textarea min 128px (`min-h-32`)                                     |
| Padding   | 16px horizontal (`px-4`)                                                           |
| Text      | `text-body`, `foreground`; placeholder `muted-foreground`                          |
| Border    | 1px `input`, radius 2px, transparent background, no shadow                         |
| Focus     | 1px `ring`                                                                         |
| Label     | above the field, `text-body-sm`, `foreground`                                      |
| Help text | below the field, `text-body-sm`, `muted-foreground`                                |
| Error     | below the field, `text-body-sm`, `destructive`                                     |
| Field gap | 8px between label, field and help (`space-y-2`); 24px between fields (`space-y-6`) |

The compact 36px select (`h-9`, `text-body-sm`) is only for the header
currency and language switchers.

## 5. Buttons

All buttons are `text-label` in Söhne Mono, uppercase, 2px radius.

| Variant / size | Use                                 | Spec                                      |
| -------------- | ----------------------------------- | ----------------------------------------- |
| `default`      | Primary action                      | `primary` fill, min height 48px, `px-6`   |
| `outline`      | Secondary action                    | 1px current-colour border, fills on hover |
| `size="lg"`    | Hero and section calls to action    | min height 56px, `px-8`                   |
| `size="sm"`    | Dense UI only                       | 36px                                      |
| `ghost` / icon | Theme toggle, menu, carousel arrows | 36×36px                                   |

Over an image: white fill with ink text, or white outline.
A form's submit button is full width and the same height as its fields (48px)
or `lg`.

## 6. Components

| Component                                           | File                                        | Notes                                                                                 |
| --------------------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------- |
| `Logo`                                              | `src/components/brand/logo.tsx`             | Always the SVG wordmark, never typed. Min width 240px.                                |
| `SectionHeading`                                    | `src/components/brand/section-heading.tsx`  | Macron + label + `h2` + lead.                                                         |
| `PageShell`, `Band`                                 | `src/components/brand/page-shell.tsx`       | Inner page opener (full-bleed painting) and full-width bands.                         |
| `NumbersCarousel`                                   | `src/components/brand/numbers-carousel.tsx` | The 16 numbers as painting cards, full bleed. Texts in `messages/*.json` → `numbers`. |
| `LifeMapPrice`, `LifeMapBuyButton`, `LifeMapBuyBar` | `src/components/brand/life-map-offer.tsx`   | Price and purchase entry points.                                                      |
| `LeadIn`                                            | `src/components/brand/lead-in.tsx`          | Bold term at the start of a list item.                                                |
| `OpticalAlign`                                      | `src/components/brand/optical-align.tsx`    | Mounted once in the root layout.                                                      |

## 7. Customer PDF

The Life Map and birthday-number PDFs (`src/lib/pdfCreation`) follow the same
system on A4: 12-column grid, split at column 7, macron, uppercase labels,
hairline rules, paintings on the cover, chapter openers and closing page.

- Fonts: Söhne Schmal Buch (titles, figures), Söhne Buch (text) and Söhne
  Mono Buch (labels). jsPDF embeds TrueType only, so the OTF files are
  converted to Latin-subset TrueType modules with `scripts/build-pdf-font.py`.
  Bold is Söhne Buch with a thin outline (`stroke` on the font role) until a
  heavier Söhne cut is licensed. Century Gothic is no longer embedded.
  The mapping lives in one place (`FONT` in `base.ts`).
- Images are pre-built into `src/assets/images/pdf/` by
  `scripts/build-pdf-assets.ts`; `scripts/pdf-sample.ts` writes sample PDFs.

## 8. Voice

Second person, calm, no exclamation marks and no urgency or scarcity. Avoid:
luck, guaranteed, cure, miracle, secret, urgent, last chance. Numbers take the
degree sign in labels (`01°`).
