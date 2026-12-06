# 2. Brand and UX

## Which supplied files to use

The owner shared 24 images: 18 unique, 6 duplicates. Not all of them belong on a website.

| File | Use | Notes |
| --- | --- | --- |
| [`logo/logo-primary-on-white.jpg`](../brand/logo/logo-primary-on-white.jpg) | **Main logo**: header, footer, light backgrounds, PDFs | The website uses this exact artwork (cropped, not redrawn): `frontend/src/assets/brand/logo.png`; next/image serves small AVIF/WebP versions |
| [`logo/logo-reverse-transparent.png`](../brand/logo/logo-reverse-transparent.png) | Logo on navy: footer, dark hero | Its white parts look invisible on a white preview; that is correct |
| [`logo/logo-badge-navy-circle.jpg`](../brand/logo/logo-badge-navy-circle.jpg) | Social avatar; source for the favicon and app icon | Crop the mountains + crescent mark for small sizes |
| [`reference/logo-variants-sheet.jpg`](../brand/reference/logo-variants-sheet.jpg) | Reference | Confirms the light and dark versions |
| [`reference/letterhead.jpg`](../brand/reference/letterhead.jpg) | Design of PDF receipts, invoices and vouchers; its **top-corner and bottom-band shapes** are used across the website (hero, footer, cards, inner pages) | Shapes traced exactly into `frontend/src/components/brand/Letterhead.tsx`; adds a darker sky tone, `#1791B6` |
| [`reference/business-card-front.png`](../brand/reference/business-card-front.png), [`-back`](../brand/reference/business-card-back.png) | Service list, contacts, angular shapes | |
| [`reference/brochure-inside-oromo.png`](../brand/reference/brochure-inside-oromo.png), [`-outside`](../brand/reference/brochure-outside-oromo.png) | Afaan Oromoo copy (about, mission, vision, trust); dotted pattern and arcs | The Harar gate photo is usable only if the agency owns it |
| Business-card print sheet (not copied) | Not for colors | Colors shifted in the print export (navy became `#362E4D`) |
| Ticket-office roll-up / story poster ([`reference/ticket-office-poster.jpg`](../brand/reference/ticket-office-poster.jpg)) | **Used in the home page's About section** (owner request): cropped to the pilgrim and aircraft, without the baked-in text and button, shown in the poster's arch, overlapping the flag photo (`frontend/src/assets/campaign/pilgrim.jpg`) | The aircraft shows another airline's livery (Lufthansa); replace with the agency's own photo when available |
| Umrah visa post, Dubai poster, landmarks poster, roll-up mockups (not copied) | **Campaign reference only** | Text is baked into the images (no translation, no screen readers, no search engines), they are heavy, and they contain third-party marks ("Blue Star Ferries") and stock of unknown license. "Up to 50% discount" needs real terms before it goes online. |
| Graduation stoles (not copied) | Not for the website | Merchandise; their bright royal blue is not a brand color |

**Needed from the owner:** the logo as a vector file (SVG, AI, EPS or PDF). The supplied files are 3000 px rasters; a vector logo is sharper and far smaller. If no vector exists, we trace one in milestone M1 and the owner approves it.

## Colors

Measured from the logo files (the same values appear in the logo, brochures and cards):

| Token | Hex | Role |
| --- | --- | --- |
| `navy` | `#1F2F63` | Primary: text, headings, primary buttons, footer |
| `sky` | `#16AADA` | Accent: icons, highlights, shapes, accent buttons (with navy text) |
| `sky-600` | `#1791B6` | Second shape tone (from the letterhead) |
| `sky-700` | `#0E7DA6` | Sky-colored **text and links** on white (derived, readable) |
| `white` | `#FFFFFF` | Base background |
| `surface` | `#F4F6FA` | Light navy-tinted section background |
| `line` | `#E3E7EF` | Borders and dividers |
| `ink-muted` | `#5B6478` | Secondary text |
| Status | green, amber, red; info uses sky | Always shown with a word, never color alone |

Readability (WCAG contrast, measured):

| Pair | Ratio | Rule |
| --- | --- | --- |
| Navy on white | 12.8 : 1 | Body text and headings |
| Navy on sky | 4.7 : 1 | OK: accent buttons use navy text |
| Sky on navy | 4.7 : 1 | OK: sky text on the navy hero and footer |
| `sky-700` on white | 4.7 : 1 | Links and sky-colored text |
| **Sky on white** | **2.7 : 1** | **Never for text**; decoration, and icons that sit next to a label |
| **White on sky** | **2.7 : 1** | **Never**: no white text on sky buttons |

## Typography

Six languages in three scripts. Each page loads only the font of its own script:

| Script | Languages | Font |
| --- | --- | --- |
| Latin | English, Afaan Oromoo (Qubee), Somali | **Poppins**: matches the "Travel Agency" lettering (confirm with the designer); weights 400, 600, 700 |
| Ethiopic (Ge'ez) | Amharic, Tigrinya | Noto Sans Ethiopic |
| Arabic (right-to-left) | Arabic | An Arabic font that sits well next to Poppins (for example Noto Kufi Arabic or IBM Plex Sans Arabic; chosen in M1) |

- All fonts are self-hosted with `next/font`; Latin text inside other pages (the logo, references, phone numbers) still uses Poppins.
- "JEBEL BRIGHT" is a drawn wordmark: always use the logo file, never type it in a font.
- Body text at least 16 px on phones (17–18 px for long text), line height 1.6; headings 28–40 px on phones.

## Logo rules

- Main logo on white or very light backgrounds; reverse logo on navy. Never on sky, never directly on a photo (use a navy overlay or a white panel).
- Minimum width 120 px for the full logo; below that, the mark only (mountains + crescent).
- Clear space around the logo equal to the height of the letter "J".
- Do not recolor, stretch, add shadows or move the parts.

## Visual language

Taken from the owner's own materials and drawn with CSS/SVG (nothing to download):

- **Angular diagonal bands** in navy and sky (business cards, letterhead) for hero edges, section breaks and the footer.
- **Crescent arc** (from the logo) as a light accent behind titles or in the hero.
- **Dotted grid** (brochures) as a faint texture on navy sections.
- **Rounded corners** (12 px) on cards, inputs and buttons for a friendly feel.
- Flat surfaces with thin borders and at most small shadows, which stay cheap while scrolling.

## Photos and icons

- Real photos first: Makkah and Madinah, Ethiopian destinations, the office, the team, real groups (with written consent). Licensed stock only where needed.
- **The home hero introduces the company, not one service** (owner brief, December 2026; reference design: text on the start side, the Makkah clock tower beside it): the eyebrow "Ethiopia's first halal tourism company" (a thin outlined pill with a shield from tablet width, a short sky bar before it on phones), the two-line headline "Travel with *faith*. / Explore with purpose.", the lead "Every journey has a meaning.", one sentence of description, the main button "Explore our journeys" (solid sky with navy text, to the services right below) and the underlined link "Plan your trip" (the request form), then three values with sky icons: halal-friendly stays, time for every prayer, multilingual guides. No list of all services in the hero on tablets and desktops: the services section follows it. **Phones** (owner design, December 2026) keep it short and aligned like the owner's mockup: a short sky bar, the bold two-line headline, the company's identity ("Ethiopia's first halal tourism company") as one light line under it, one white button "Explore our journeys", and at the bottom two rows of outlined shortcuts with icons (Umrah, Visas, Flight tickets, Hajj, Transport); the lead, description, "Plan your trip" link and the values are for wider screens ("Plan my trip" slides in with the floating buttons after the first scroll). The text is fixed and rendered on the server; only the photos change (`components/home/HeroPhotos.tsx`): Makkah and Madinah take turns with Ethiopia (Harar's Jamia mosque, the Bale Mountains), one every 4.5 seconds, each still moving with a slow camera move (CSS only, still for reduced motion and data saver). The photo runs under the whole hero on every screen (owner request: the text side as clean as the photo side, no edge between them). On wide screens it reaches about 18 % past the end edge of the screen, so its subject stands beside the words instead of under them, and one smooth navy shade from the start side keeps the text readable; phones and tablets show it under their own navy shades. Each photo has a focal point for each (`homeHeroPhotos` in `content/hero-slides.ts`). The current photos are temporary Unsplash and Wikimedia Commons images, listed in [photo-credits.md](../brand/photo-credits.md); replace them with the agency's own (a wide photo of Makkah and good Ethiopian landscapes at 2000 px would suit the hero best).
- No text inside images: titles, prices and offers are real text placed over or beside the photo.
- Every photo is optimized by the site (AVIF/WebP); hero images stay around 120 KB or less.
- One line-icon set (for example Lucide) as inline SVG, always next to a text label.

## Voice

Simple, warm, respectful, short sentences. The same words everywhere: **Request**, **Get a price**, **Apply**, **Track my booking**, **Call us**, **Chat with us**. Prices appear only in the quotes and messages a customer receives, always with the currency, for example `185,000 ETB`.

## UX principles: website

1. **Phone first.** Designed at 360–390 px; desktop is the enhancement. Tap targets at least 44 px.
2. **Help is one tap away.** A sticky bottom bar on phones: Call · Chat (Telegram/WhatsApp) · Request. "24/7" is visible on every page.
3. **One main action per screen**, clearly styled; secondary actions look secondary.
4. **Short, step-by-step forms** with progress ("Step 1 of 4"). Ask only what is needed now; documents can follow later. Native phone, date and number inputs.
5. **No account needed.** The phone number is the identity; the reference number is easy to read out on a call (`JB-26-483920`).
6. **No prices on the site, but never a dead end** (D1). Every package and service says how the price comes ("We will call you with the price within 30 minutes") and offers Call, Chat and Request side by side. The price the customer then receives shows the full total, what is included and excluded, the deposit, the balance and its due date.
7. **Always say what happens next**, with a time ("We will call you within 30 minutes").
8. **Trust next to decisions:** license number, office address and map link, real photos, testimonials, halal commitment.
9. **Every word in the visitor's language** (six languages), icons always with labels. The language pill sits in the bottom-left corner of every page, and switching keeps you on the same page.
10. **Accessible:** WCAG 2.2 AA, visible focus, a label on every field, errors shown next to the field in plain words.
11. **Light on mobile data:** fast on 3G/4G, no autoplay video, no heavy widgets, and forms still submit if JavaScript fails to load.
12. **Right-to-left done properly for Arabic:** the whole layout mirrors (menus, steps, arrows, diagonal shapes), built with start/end spacing rather than left/right. The logo, phone numbers, prices and booking references stay left-to-right.
13. **Text that grows:** translated text is often 30–40% longer than English, so buttons and menus wrap gracefully instead of cutting words.

## UX principles: Staff Portal

1. **Start from work, not menus.** The home screen ("Today") lists what needs action: new requests, payments to check, missing documents, departures soon.
2. **One pattern everywhere:** list → detail, with filters and search at the top.
3. **Search anything** from the top bar: name, phone, reference, passport number.
4. **Status chips** with words and colors, and one clear "next step" button per booking.
5. **Everything about a booking on one page:** travelers, documents, money, visas, tickets, notes and history.
6. **No double entry:** staff create bookings for walk-in and phone customers with the same forms the website uses.
7. **Safe actions:** confirmation before cancel or refund; every change recorded in the history.
8. **Desktop first, usable on a tablet or phone** for checking and approving on the move.
9. **Each staff member works in their language:** English, Afaan Oromoo, Amharic or Arabic (right-to-left), chosen from the same language pill at the bottom of the sidebar.
10. **Speed of reply is visible:** every request waiting for a price shows how long it has waited, so nobody is left without an answer.

## Shared components (built in milestone M1)

Buttons (primary navy, accent sky with navy text, outline, text), links, text input, select, date, phone input, file upload with progress, stepper, cards (service, package, offer), quote summary (tracking page), language pill, status chip, alert, accordion (`<details>`), dialog (`<dialog>`), tabs, header, footer, sticky contact bar, section shapes, empty and error states, toast. The Staff Portal adds a data table, filters, side panel, timeline and board view.
