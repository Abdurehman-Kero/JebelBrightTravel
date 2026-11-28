# 3. Website

## Goals

- Turn visitors into requests (packages, visas, flights, hotels, transport), mostly from phones.
- Answer the common questions (what is included, documents, dates, how it works) so fewer calls are needed just for information.
- **No prices on the website** (D1): every request gets a fast, personal reply with the price.
- Let customers follow their booking without calling.
- Feel as fast as a static page, including while scrolling (budgets in [architecture](05-architecture.md#performance-budgets)).

## Sitemap

Every page exists in six languages: `/en` (default), `/om` Afaan Oromoo, `/am` Amharic, `/ar` Arabic, `/so` Somali, `/ti` Tigrinya. `/` opens English, or the language the visitor chose before.

```
/                         Home
/umrah                    Umrah: packages, departures, what is included, FAQ
/umrah/[package]          Umrah package detail + request
/hajj                     Hajj: information, season, pre-registration
/flights                  Flight tickets: get a price
/visas                    Visa list (Umrah, Dubai, ...)
/visas/[visa]             Visa detail: documents, processing time + apply
/tours                    Tours in Ethiopia
/tours/[package]          Tour detail + request
/hotels                   Hotel booking: get a price
/transport                Transport: get a price
/offers                   Current offers (with terms)
/gallery                  Gallery: photos by category (Umrah, Hajj, tours, hotels, travelers, team), viewer, trip videos
/about                    Story, mission, vision, values, team, license
/contact                  Phones, chat, address, map link, hours, message form
/faq                      Questions by service
/track                    Track my booking (reference + phone)
/book/...                 Request steps (not indexed by search engines)
/terms /privacy /refunds  Legal pages
(phase 2) /account        My trips (login with an SMS code)
(phase 3) /guides         Travel guides and news
```

## On every page

- **Header (white):** main logo; menu (Umrah & Hajj · Flights · Visas · Tours · Hotels & Transport · About · Contact); "Call 24/7".
- **Phone menu:** opens without JavaScript (`<details>`), large rows.
- **Language pill (bottom-left corner):** see below.
- **Sticky bottom bar on phones:** Call · Chat · Request (the third button changes per page: "Request", "Apply", "Get a price").
- **Footer (navy):** reverse logo, services, contacts, address, socials, legal links, license number, and the six languages as plain links.

## Language pill

```
 ┌──────────────────┐
 │ ✓ English        │
 │   Afaan Oromoo   │
 │   አማርኛ          │
 │   العربية        │
 │   Soomaali       │
 │   ትግርኛ          │
 └──────────────────┘
 ( ◍ EN ▾ )              fixed, bottom-left
```

- A small navy pill with a globe icon, the current language code (EN, OM, AM, AR, SO, TI) and an arrow, fixed in the **bottom-left corner of every page**, 44 px tall.
- It opens upward into a small white menu that lists the six languages in their own script, with the current one ticked. No flags (a language is not a country).
- Choosing a language opens the same page in that language and remembers the choice for the next visit.
- It stays in the same corner in every language, including Arabic, so people always find it in the same place.
- On phones it floats just above the sticky action bar and never covers form buttons (pages get enough bottom space).
- It works without JavaScript (`<details>`), and a fixed element costs nothing while scrolling.

## Home page (phone)

```
┌─────────────────────────────────┐
│ [logo]                      ☰   │ header
├─────────────────────────────────┤
│ navy hero, sky diagonal shapes  │
│ Your trip, simplified.          │
│ We plan. You explore.           │
│ [ Umrah packages ]   accent     │
│ [ Get a flight price ] outline  │
├─────────────────────────────────┤
│ What do you need?               │
│ [Umrah & Hajj] [Flights] [Visas]│
│ [Tours] [Hotels] [Transport]    │
├─────────────────────────────────┤
│ Next Umrah departures           │
│ ┌─────────────────────────────┐ │
│ │ photo                       │ │
│ │ 15 days · 12 Jan 2027       │ │
│ │ 8 seats left   [Get price]  │ │
│ └─────────────────────────────┘ │
├─────────────────────────────────┤
│ Why Jebel Bright: licensed ·    │
│ 24/7 · halal · always reachable │
│ How it works: 1 → 2 → 3 → 4     │
│ Current offer                   │
│ Tours in Ethiopia               │
│ What travelers say · FAQ        │
│ Visit or call us                │
├─────────────────────────────────┤
│ footer (navy), all languages    │
├─────────────────────────────────┤
│ ( EN ▾ )  language pill         │
│ [ Call ]  [ Chat ]  [Request ]  │ sticky bar
└─────────────────────────────────┘
```

Desktop keeps the same order: hero with a photo on the right, the six service tiles in one row, packages in a 3-column grid, the language pill in the bottom-left corner and a floating Call/Chat button in the bottom-right.

### Trip videos and traveler stories (owner request)

- **Trip videos start by themselves.** When the visitor scrolls to the featured video it starts silently (browsers always allow that), then, if the browser allows sound, the volume rises slowly from quiet to full over about 7 seconds. Browsers only allow sound after the visitor has tapped, clicked or pressed a key somewhere on the page; until then a "Turn sound on" button appears, and tapping it starts the same slow rise. It pauses when scrolled out of view and resumes when back, unless the visitor paused it with the pause button (top corner of the picture). It never starts by itself with "reduce motion" or the browser's data saver on, and other videos load only when tapped. The player is controlled through the embed's own message channel, so no extra YouTube script is loaded.
- **Sound.** Browsers allow sound only after a real tap, click or key press on the page. The first tap or key press anywhere on the page (outside the player) switches the sound on, rising from quiet. If a browser still refuses the unmute, the video goes back to silent playing and the "Turn sound on" button stays. A visitor who turns the sound off themselves is never switched back on.
- **Traveler stories** (the old text testimonials, now video): the first story plays by itself when scrolled into view, exactly like the trip video; an interview with a traveler or pilgrim, uploaded to the agency's YouTube channel; the Staff Portal stores the YouTube link, the traveler's name, trip and a short quote per language. The picture is YouTube's thumbnail; the player loads only when a story is tapped. Ask the traveler for written consent before publishing, and film horizontally when possible (phone-style vertical videos also work, with side bars).

### Announcements strip (owner request)

Right after "What do you need?": a light section (framed with the letterhead's top corner, like the trip videos) titled "Announcements from our office" where the office's poster graphics glide slowly past (right to left; left to right in Arabic), for **any** service, not only Umrah or Hajj: new rounds, orientation calls, offers, visa news, tours. Each poster opens the request form for its service. It stops while the pointer rests on it or a poster has keyboard focus (the owner asked for no pause button), and becomes a plain swipeable row for visitors who prefer reduced motion. Pure CSS motion, no scroll code.

- **Managed in the Staff Portal** (content editor): upload the graphic, a title per language (it is the accessible text of the poster, because text inside an image cannot be translated or read by screen readers), the related service, optional link, start and end dates, and the order. Expired posters leave the strip by themselves; the section hides when there are none. Changes appear on the site within seconds (cache tag `announcements`).
- **Graphic guidance for staff:** upload at least 1000 px wide (portrait or square), no prices (decision D1), contact details only if they are the agency's own, and partner logos only with the partner's agreement.
- **Today:** four sample posters (the owner's co-branded Umrah posters) marked "Sample" until the portal exists.

"How it works" explains the request flow in four steps: 1 Choose and send a request → 2 We call you with the price → 3 Accept and pay → 4 We prepare everything.

## Service page template

Umrah, Hajj, Flights, Visas, Tours, Hotels and Transport all use one layout, so customers learn it once:

1. Title, one-line promise, main action.
2. Packages and departures, or the request form (whichever fits the service).
3. What is included / how it works.
4. Documents needed (from the configurable checklist).
5. How price and payment work: "Send a request and we call you with the price within 30 minutes (8:00–20:00); then pay a deposit by transfer or at the office."
6. FAQ for this service.
7. Call and chat strip.

## Package page (Umrah or tour)

```
┌─────────────────────────────────┐
│ photo (one, optimized)          │
│ Umrah 15 days · Economy         │
│ ✓ Visa  ✓ Flights  ✓ Hotels     │
│ Price: we send it to you within │
│ 30 minutes of your request      │
├─────────────────────────────────┤
│ Choose a departure              │
│ ( ) 12 Jan 2027 · 8 seats left  │
│ ( ) 02 Feb 2027 · few seats     │
│ ( ) 20 Feb 2027 · full          │
├─────────────────────────────────┤
│ Room: Quad · Triple · Double    │
│ Travelers: adults/children/baby │
├─────────────────────────────────┤
│ Day by day (expandable)         │
│ Hotels: Makkah, distance to     │
│ the Haram; Madinah              │
│ Included / not included         │
│ Documents needed                │
│ How price and payment work      │
│ FAQ                             │
├─────────────────────────────────┤
│ [ Call ]  [ Chat ]  [Request ]  │
└─────────────────────────────────┘
```

## Request flows

Every flow: no account, numbered steps, progress kept on the same device, clear errors, no payment at this point, then a **confirmation page and an SMS** with the reference number and "we will call you with the price".

### A. Package request (Umrah, tours)

1. **Trip:** departure date, room type, number of adults, children and infants (chosen on the package page, editable here).
2. **Travelers:** name as in the passport, gender, date of birth; passport number and expiry now or later. "I am requesting for someone else" option.
3. **Contact:** requester's name and phone (+251 9…, +251 7… or an international number), optional email, preferred language, best time to call.
4. **Review and send:** summary of the choices; terms and privacy consent.
5. **Done:** reference number, "we will call you with the price within 30 minutes (8:00–20:00)", links to track the request or chat now.

### B. Hajj pre-registration

Name, phone, number of people, preferred package type, city; passport details optional. Staff contact the person when the season opens. Once the Hajj process is confirmed (D9), this becomes a package request like A.

### C. Visa application

1. Choose the visa: length of stay, processing time and required documents are shown before starting.
2. Applicants: passport details.
3. Upload documents: passport bio page, photo, and whatever that visa's checklist requires. Photos are reduced in size on the phone before upload, which saves mobile data.
4. Review and send.
5. Done.

### D. Price requests (flights, hotels, transport)

One short form each:

- **Flights:** one-way, return or multi-city; from and to (common airports first: Addis Ababa, Jeddah, Madinah, Dubai…; type to find others); dates; flexible ±3 days; passengers by age; cabin; preferred airline (optional); notes.
- **Hotels:** city, check-in and check-out, rooms and guests, stars or budget, close to the Haram (Makkah and Madinah only), notes.
- **Transport:** airport transfer, car with driver or group bus; from and to; date and time; passengers; luggage; notes.
- Then contact details and send.

### Request page: M1 preview (built)

`/[lang]/request` is built as a quick request that serves all services: three steps (what you need, how to reach you, review), a progress bar, errors in the visitor's language, and a side panel with "what happens next" and the call, WhatsApp and Telegram links. The hero search bar, every "Get the price" button, the announcement posters and the phone action bar open it with `?service=` and `?details=` already filled in. The page stays static; the form reads those values in the browser after load.

**Nothing is stored yet.** Until the request API exists (milestone M4), the last step hands the finished message to WhatsApp (pre-filled) or Telegram (message copied, chat opened) and offers a call. The package, Hajj, visa and flight-specific forms (flows A to D above), the reference number, SMS confirmation and tracking replace this in M4.

### Umrah page: M1 preview (built)

`/[lang]/umrah` follows the package page plan above, as one page until real packages exist: a promise with trust cues, then **Plan your trip** (departure, room, travelers), what is included and not, the day-by-day programme, hotels, documents, how price and payment work, FAQ and a contact strip. Design rules applied:

- **Defaults make the first tap valid:** the first open departure and a quad room are preselected, so "Get the price" works at once.
- **Error prevention instead of error messages:** a full departure cannot be chosen; the steppers stop at the seats left; infants cannot outnumber adults; switching departure shrinks the group to fit.
- **Visibility:** the summary beside the choices (below them on phones) updates live and is announced to screen readers.
- **Recognition over recall:** choices are cards with plain words, dates in the visitor's language with the Hijri month and the Ethiopian date, seat status in words and an icon (never colour alone).
- **Progressive disclosure:** day by day and the FAQ are accordions (no JavaScript); the first item is open.
- **Mobile first:** 44 px touch targets, one column, the sticky summary only on wide screens.
- **No prices (D1):** every path ends in "Get the price", which opens the request page with the whole choice written into the details.

**Inner-page pattern (set by this page, to reuse for Hajj, flights, visas and the others):** the header is the solid white bar and the menu item of the current section has a sky underline and `aria-current="page"` (phone menu: a tinted pill), so people always see where they are; the hero is shorter than the home hero, with a breadcrumb ("Home › Umrah"), eyebrow, title, a one-line promise, a primary and a secondary button at the bottom-left of a slowly crossfading photo (CSS only), and a floating strip that overlaps its bottom edge (trust points and the next departure), so the first real content peeks in on the first screen.

**Service pages (built): Hajj, Flights, Visas.** They use one template (`components/service/ServicePage.tsx`) that follows the "Service page template" above: the inner-page hero, a trust strip, four reasons, "how it works" in three steps, documents next to the price note, a FAQ and the contact strip. Only the words, photos and icons differ, so adding Hotels and Transport or Tours later is mostly copy. Rules: Hajj is information and early registration only until the process is confirmed (decision D9), with the button "Register interest"; flights and visas end in "Get a flight price" and "Apply for a visa", which open the request page with the service preselected; no prices anywhere (D1). The documents lists contain only what the plan already states (passport valid 6 months, white-background photo, vaccination certificate for Umrah) and promise the exact list per case.

**Also built on the same hero and template:** Hotels & transport (service template), Tours (`/tours`, the "view all" page: three photo cards and the other places as pills; each place gets its own page when the owner sends details) and Contact (the three contact cards under the hero). The hero takes any set of three or four photos, so a page about Ethiopia shows Ethiopian photos (the Tours page does) and Makkah and Madinah photos stay on the pilgrimage pages. Not built yet: the detail pages for single packages and places.

**About, FAQ, Tracking and the legal pages (built).** Every link on the site now leads to a real page (checked by crawling all 15 pages in all six languages: no broken internal link).

- **About** (`/about`): story (with the owner's flag photo and pilgrim picture), mission and vision, the four promises, how it works, every service as a card, the brochure quote and the contact cards. It uses only what the brochure says: no founding year, license number, team names or numbers are shown until the owner provides them (see "What we need from the owner" in the roadmap).
- **FAQ** (`/faq`): every question the site already answers, grouped by topic (general and Umrah, Hajj, flights, visas, hotels and transport), with chips that jump to a topic and the questions as an accordion. It writes no new answers, so it cannot disagree with the pages the questions also appear on. It also carries schema.org FAQ markup for search engines (17 questions).
- **Tracking** (`/track`, not in search results): reference number and phone number in, the booking's stages out (request, price, acceptance, deposit, documents, visa, tickets, ready), each marked done, in progress or next, with the latest update. **There is no booking system yet (milestone M4)**, so only a sample booking (reference `JB-DEMO`, marked "Sample") shows a result; any other reference says online tracking is not open yet and offers a call. Nothing is sent anywhere. In M4 the lookup becomes a real request, checked against the phone number.
- **Terms, Privacy and Refund policy** (`/terms`, `/privacy`, `/refunds`, not in search results): the footer links to them, but the text is the owner's to provide (the plan lists the refund and cancellation policy and the terms among the things we still need). Each page says honestly that it is being prepared and offers a way to ask. No legal text was invented.

The programme, inclusions, hotels and departures are **sample content** (marked) until the agency confirms them; they will come from the Staff Portal (departures, packages) in M2 and M7. Separate package pages (`/umrah/[package]`) and a Hajj version follow when real data exists.

### Gallery and tab content (owner request, built as a preview)

**Gallery** (`/[lang]/gallery`, in the main menu between Hotels & transport and About us): a modern photo page meant to impress new customers and send them to a request. A hero, a mosaic of featured photos, filter chips by category (only categories that have photos show), a masonry of every photo (two columns on phones), a full-screen viewer (arrow keys and buttons, Escape closes, a "Plan a trip like this" button that opens the request for that photo's service) and the trip videos below. All photos are in the page HTML, so it works and is indexed without JavaScript; only the filter and the viewer use a small script. A short photo strip with a link to the gallery also appears on the home page and on the Umrah, Hajj, Hotels, Tours and About pages.

**Where the photos come from.** Today from `frontend/src/content/gallery.ts` (the ten photos the site has, marked "Sample"). In production staff add them in the Staff Portal (Website > Gallery, milestone M7): upload photos, choose a category and an optional album ("Umrah, October 2026"), write a caption in each language, mark favourites (they feed the mosaic and the strips), set the order and publish; the site updates within seconds like every other content type. The photo and album tables are added to the database with that milestone (media assets already exist). Photos stay at most about 2000 px wide and are served by `next/image`.

**What every tab now contains** (texts in `extras` of the six dictionaries; each page has an "On this page" row of anchors):

| Tab | Added |
| --- | --- |
| Umrah | Levels (Economy, Standard, Ramadan), the Umrah step by step, who can travel (families, women, elderly, groups), packing list, four more questions |
| Hajj | The Hajj journey (register to return), what to know before registering, the days of Hajj, packing list, four more questions |
| Flights | Where we fly, more than a ticket (groups, changes, assistance, bundles), before you book, more questions |
| Visas | Visas we handle (Umrah, Dubai 30 and 60 days, others on request), how to avoid delays, more questions |
| Hotels & transport | Choose your stay (by distance), room types, transport for every step, more questions |
| Tours | Kinds of trips, more places (Harar Jugol, Negash, Lalibela, Simien, Lake Tana, Danakil), best time to go, what is included, questions |
| About | Values, promises |
| Contact | Opening and answering times, urgent help during a trip, who to talk to (each card opens the matching request), visit our office |
| FAQ | A topic for every tab, built from the same lists the pages show |

Nothing invented: no prices, no figures, no licence number or founding year (they stay out until the owner sends them). The Hajj texts follow decision D9 (information and pre-registration until the owner confirms the process). Translations are AI drafts until native speakers review them.

### E. Contact and call-back

Name, phone, service, message, best time to call. Arrives in the Staff Portal inbox.

### After every request: price, acceptance, payment

1. Staff call or message the customer with the price within the promised time. The Staff Portal shows a reply timer.
2. The price (quote) also arrives by SMS as a link to the tracking page: total, what is included and excluded, deposit, balance and due date, valid until.
3. The customer accepts on the tracking page, or tells staff on the phone.
4. Payment: bank or mobile-money transfer with receipt upload, or at the office (online payment in phase 2).
5. Staff verify the payment → booking confirmed (SMS).

For package departures, seats are held from the moment the price is sent until the quote expires (for example 48 hours). Staff can extend or release a hold.

## Tracking a booking

`/track` asks for the reference and the phone number.

- **Shows:** the steps in plain words (Received → Price sent → Confirmed → Preparing documents → Ready to travel → Completed), the agreed price, amount paid and due, what is missing ("Upload the passport for 1 traveler"), the next step, and the agency's contacts.
- **Allows:** accepting the price, uploading receipts and missing documents.
- **Never shows** personal documents or passport numbers. Tickets, visas and receipts are sent by staff, or from phase 2 downloaded after a one-time SMS code.

Customers see simple words; staff see detailed statuses (see [Staff Portal statuses](04-staff-portal.md#statuses)).

## Messages to customers

By SMS (and email when given), in the customer's language, each with the reference and a tracking link:
request received (we will call you with the price) · price ready · payment received, or a problem with the payment · booking confirmed · documents missing · visa ready · ticket ready · balance reminder · departure reminder (7 days and 1 day before) · welcome home and feedback request.

An SMS in Amharic, Tigrinya or Arabic holds about 70 characters instead of 160, so it costs more per message. Templates stay short and link to the tracking page for details.

## Languages

Decided: **English is the default**, and visitors can switch to **Afaan Oromoo, Amharic, Arabic, Somali or Tigrinya** with the language pill. Everything customers see is translated: menus, buttons, forms, error messages, package and service content, FAQ, legal pages, the tracking page, SMS and emails.

- **Static and fast:** the language is part of the URL, so all six versions of every page are prerendered. A page loads only its own language's text and font.
- **Arabic is right-to-left:** mirrored layout (see [UX principles](02-brand-and-ux.md#ux-principles-website)); the language pill stays bottom-left.
- **Where translations live:** interface text in translation files (one per language, checked so no key is missing); content (packages, FAQ, pages, offers) translated in the Staff Portal, field by field. Publishing warns when a language is missing; the site then shows English for that field with a small note.
- **How translations are made:** AI-assisted first drafts, then a native speaker reviews each language before it goes live, with extra care for religious terms (Umrah and Hajj rites) and legal text.
- **Dates and numbers:** Gregorian dates everywhere; Afaan Oromoo, Amharic and Tigrinya pages also show the Ethiopian date for departures; Umrah and Hajj departures show the Hijri month in every language. Phone numbers, dates and references use 0–9 digits in every language.

## Search engines and sharing

- Title and description per page and language, `hreflang` links between the six versions, sitemap, robots rules.
- Structured data: TravelAgency (name, address, phone, hours), packages described as trips (without prices), FAQ.
- A branded preview image for every package and service, so links shared on Telegram and Facebook look good.
- A Google Business Profile for the office (map searches such as "Umrah agency Addis Ababa").

## Measurement

Privacy-friendly analytics loaded after the page is idle. Events: request sent, call tap, chat tap, language switch, and the step where people leave a form.

## What is static and what is live

| Part | How it is served |
| --- | --- |
| Information pages, packages, visas, offers, FAQ | Static; refreshed within seconds when staff publish |
| Seats left and departure status | Short cache (about a minute), refreshed on every hold or booking |
| Request forms | Static page; the form is a small interactive part |
| Tracking page | Live, only after reference + phone |
| My trips (phase 2) | Live, separate area, after SMS login |
