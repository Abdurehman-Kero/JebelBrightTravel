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

- **A featured YouTube video starts by itself.** When the visitor scrolls to the featured video it starts silently (browsers always allow that), then, if the browser allows sound, the volume rises slowly from quiet to full over about 7 seconds. Browsers only allow sound after the visitor has tapped, clicked or pressed a key somewhere on the page; until then a "Turn sound on" button appears, and tapping it starts the same slow rise. It pauses when scrolled out of view and resumes when back, unless the visitor paused it with the pause button (top corner of the picture). It never starts by itself with "reduce motion" or the browser's data saver on, and other videos load only when tapped. The player is controlled through the embed's own message channel, so no extra YouTube script is loaded.
- **Sound.** The sound of a YouTube video always rises from quiet, also each time it carries on after a pause (scrolled back to, tab opened again, play pressed). Browsers allow sound only after a real tap, click or key press on the page. The first tap or key press anywhere on the page (outside the player) switches the sound on, rising from quiet. If a browser still refuses the unmute, the video goes back to silent playing and the "Turn sound on" button stays. A visitor who turns the sound off themselves is never switched back on.
- **YouTube, TikTok or any link (built).** Staff paste the address of the video in the Staff Portal, for a trip video or a traveler story, and the website does what fits it: a **YouTube** video plays in our own player (as above); a **TikTok** video plays in TikTok's own embedded player; the featured one starts by itself when scrolled to, like YouTube, but without sound (the visitor turns it on with TikTok's speaker button: TikTok gives a page no way to raise its volume gradually), and it pauses when scrolled away; **any other link** (Instagram, Facebook, Telegram, a YouTube channel...) is a card with our own cover picture and a button "Open on Instagram" that opens it in a new tab. Under the player there is no "Open on TikTok / YouTube" link (owner request, December 2026); the address is still kept, and a card for another website, or a player that fails or is slow, still offers it. If TikTok is slow, blocked or cannot play the video, the card says so and offers that link; nothing from YouTube or TikTok loads with the page. The phone app's TikTok "Copy link" (a short link) is looked up when the video is saved; if that fails it opens on TikTok instead. **Covers:** the cover of a YouTube or a TikTok video is fetched once when the video is saved and kept on our own server, so the site never asks YouTube or TikTok for a picture; for any other link, and if a lookup fails, staff upload one (a screenshot of the video, vertical works best), and the portal flags videos without one.
- **Phone videos and wide videos (built, owner request).** When staff add a trip video or a story's video they choose **Phone video (tall)** or **Wide video** (the link suggests the answer: TikTok and YouTube Shorts are tall). On **phones** a phone video gets a tall player. On **tablets and computers** every video has the same wide player: a phone video stands whole in its middle, nothing cut off, with a soft copy of its cover picture at the sides, and the pictures in the lists are wide like the others. The cover of a tall YouTube video is YouTube's upright picture when it has one. A YouTube video added before this choice counts as wide: if it was filmed upright, open it and pick Phone video.
- **Traveler stories** (the old text testimonials, now video): the first YouTube story plays by itself when scrolled into view, exactly like the trip video; an interview with a traveler or pilgrim, uploaded to the agency's YouTube channel or TikTok (or any other website); the Staff Portal stores the link, the traveler's name, trip and a short quote per language. The cover picture is YouTube's thumbnail or the one staff uploaded; the player loads only when a story is tapped. Ask the traveler for written consent before publishing, and tell the form how it was filmed: upright (phone) and sideways videos both work.

### Announcements strip (owner request)

Right after "What do you need?": a light section (framed with the letterhead's top corner, like the trip videos) titled "Announcements from our office" where the office's poster graphics glide slowly past (right to left; left to right in Arabic), for **any** service, not only Umrah or Hajj: new rounds, orientation calls, offers, visa news, tours. Each poster opens the request form for its service. It stops while the pointer rests on it or a poster has keyboard focus (the owner asked for no pause button), and becomes a plain swipeable row for visitors who prefer reduced motion. Pure CSS motion, no scroll code.

- **Managed in the Staff Portal** (content editor): upload the graphic, a title per language (it is the accessible text of the poster, because text inside an image cannot be translated or read by screen readers), the related service, optional link, start and end dates, and the order. Expired posters leave the strip by themselves; the section hides when there are none. Changes appear on the site within a second or two (cache tag `offers`). **Built:** Staff Portal > Website > Announcements.
- **Graphic guidance for staff:** upload at least 1000 px wide (portrait or square), no prices (decision D1), contact details only if they are the agency's own, and partner logos only with the partner's agreement.
- **Sample data:** `npm run db:seed` puts four sample posters (the owner's co-branded Umrah posters) in a development database. A production database starts with none: the strip stays hidden until staff add one.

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

`/[lang]/request` is built as a quick request that serves all services. **It opens as a pop-up over the page you are on** (owner request, December 2026): every "Book now", "Request details" and "Plan my trip" link anywhere on the site opens the same form in a window (a sheet from the bottom on phones, a window in the middle from tablet width), with the service and the trip's name already filled in, so nobody loses the page they were reading. The address still becomes `/request`, so the browser's Back closes it, a reload or a shared link shows the full page, and search engines index that page as before (Next's intercepting route `@modal/(.)request`; the page and the pop-up share one form, `components/request/`). The form is **two steps**: what you need (the service as buttons with a picture of each, and a few words) and how to reach you (name, phone, how we should contact you, and "More options" for email, language and best time; the agreement box sits on that step, so there is no third page to review). Sending shows the reference number inside the window; the X, Escape or Back close it, tapping outside does not, so nothing typed is lost by accident. Every "Request details" button (formerly "Get the price": the site no longer leads with money; the price is part of what we send back, owner request 2026-11-30), the announcement posters and the phone action bar open it with `?service=` (and `?details=` where they have text) already filled in. The home page hero no longer has a request bar (owner request, 2026-11-30): it introduces the company and links to the services below and to this form ("Plan your trip"). The page stays static; the form reads those values in the browser after load.

**Requests are stored (built).** The last step sends the form to our own system (`POST /api/public/requests`, through the site's `/api/requests` rewrite): the visitor gets a reference number (`JB-26-xxxxxx`), and the request appears in the Staff Portal Inbox for the CEO and all staff. WhatsApp and Telegram are no longer how a request is sent (they stay as "Prefer to talk?" links). The form has a hidden honeypot field, a per-phone limit and the same phone check as the API. What is still to come: the package, Hajj, visa and flight-specific forms (flows A to D above), SMS confirmation, and tracking a real reference on the Track page.

### Umrah page: M1 preview (built)

`/[lang]/umrah` follows the package page plan above, as one page until real packages exist: a promise with trust cues, then **Plan your trip** (departure, room, travelers), what is included and not, the day-by-day programme, the levels, and then a short Umrah guide (December 2026, after an owner reference page): a full-width photo of the Haram with one line, the rites step by step, **the two holy cities** (Makkah and Madinah, one large photo and one text column each: what the days there are for, the hotel, the ziyarah places; `components/umrah/UmrahGuide.tsx`), who can travel, a full-width photo of Madinah, **before you travel** (health, visa, money and phone, the orientation meeting), documents with how price and payment work, what to pack, **help during your trip** (the guide, feeling unwell, getting separated, the office answering 24/7), FAQ, the gallery strip and a navy contact card with a faint photo. The "On this page" chips lead to each chapter. Design rules applied:

- **Defaults make the first tap valid:** the first open departure and a quad room are preselected, so "Get the price" works at once.
- **Error prevention instead of error messages:** a full departure cannot be chosen; the steppers stop at the seats left; infants cannot outnumber adults; switching departure shrinks the group to fit.
- **Visibility:** the summary beside the choices (below them on phones) updates live and is announced to screen readers.
- **Recognition over recall:** choices are cards with plain words, dates in the visitor's language with the Hijri month and the Ethiopian date, seat status in words and an icon (never colour alone).
- **Progressive disclosure:** day by day and the FAQ are accordions (no JavaScript); the first item is open.
- **Mobile first:** 44 px touch targets, one column, the sticky summary only on wide screens.
- **No prices (D1):** every path ends in "Get the price", which opens the request page with the whole choice written into the details.

**Inner-page pattern (set by this page, to reuse for Hajj, flights, visas and the others):** the header is the solid white bar and the menu item of the current section has a sky underline and `aria-current="page"` (phone menu: a tinted pill), so people always see where they are; the hero is shorter than the home hero, with a breadcrumb ("Home › Umrah"), eyebrow, title, a one-line promise, a primary and a secondary button at the bottom-left of a photo that keeps slowly moving and crossfades into the next (CSS only), and a floating strip that overlaps its bottom edge (trust points and the next departure), so the first real content peeks in on the first screen.

**Service pages (built): Hajj, Flights, Visas.** They use one template (`components/service/ServicePage.tsx`) that follows the "Service page template" above: the inner-page hero, a trust strip, four reasons, "how it works" in three steps, documents next to the price note, a FAQ and the contact strip. Only the words, photos and icons differ, so adding Hotels and Transport or Tours later is mostly copy. Rules: Hajj is information and early registration only until the process is confirmed (decision D9), with the button "Register interest"; flights and visas end in "Get a flight price" and "Apply for a visa", which open the request page with the service preselected; no prices anywhere (D1). The documents lists contain only what the plan already states (passport valid 6 months, white-background photo, vaccination certificate for Umrah) and promise the exact list per case.

**Also built on the same hero and template:** Hotels & transport (service template) and Contact (the three contact cards under the hero). The hero takes any set of three or four photos, so a page about Ethiopia shows Ethiopian photos (the Tours page does) and Makkah and Madinah photos stay on the pilgrimage pages. Not built yet: the detail pages for single packages and places.

**Tours in Ethiopia** (owner brief, December 2026; `components/tours/`). `/tours` opens with a short navy introduction ("Explore Ethiopia, *the Halal Way.*", three of the places beside it on wide screens), then straight into the packages: a **Domestic / International** switch and, under Domestic, a filter by type (All, Nature & adventure, Wildlife & safari, Culture & heritage, Relax & scenic) with counts. Both are radio buttons styled as buttons and filtered by CSS `:has` (`.tour-explorer` in `globals.css`): no script, keyboard friendly. The first package is a large card with its words on the photo; the others are cards (photo, label, name, place, two lines, length, rating, "View details" and "Book now"), compact rows on phones so many can be compared. International shows the agency's services abroad (Umrah, Hajj, visas, flights, hotels) and a way to ask for anywhere else. Under the packages: the places without a package yet and "Plan a custom trip", "Travel the halal way" (prayer and meals planned with the traveler, families and groups, the team: offers to arrange, never a promise about every trip), the best time to go, questions, gallery and contact. **Each package has its own page** `/tours/<name>` (built ahead; one added later is built on its first visit): photo with its credit, label, name, place, length, rating, short description, the full experience, what it includes, why choose it, a booking panel ("Book now" opens the request form with the trip's name, WhatsApp with a ready message, call, the facts and the prayer-and-meals note) and three other journeys. A tour without a photo of its own place shows a plain navy card saying the photo is coming, never another place. The home page shows the packages staff mark for it (up to six).

**About, FAQ, Tracking and the legal pages (built).** Every link on the site now leads to a real page (checked by crawling all 15 pages in all six languages: no broken internal link).

- **About** (`/about`): story (with the owner's flag photo and pilgrim picture), mission and vision, the four promises, how it works, every service as a card, the brochure quote and the contact cards. It uses only what the brochure says: no founding year, license number, team names or numbers are shown until the owner provides them (see "What we need from the owner" in the roadmap).
- **FAQ** (`/faq`): every question the site already answers, grouped by topic (general and Umrah, Hajj, flights, visas, hotels and transport), with chips that jump to a topic and the questions as an accordion. It writes no new answers, so it cannot disagree with the pages the questions also appear on. It also carries schema.org FAQ markup for search engines (17 questions).
- **Tracking** (`/track`, not in search results): reference number and phone number in, the booking's stages out (request, price, acceptance, deposit, documents, visa, tickets, ready), each marked done, in progress or next, with the latest update. **There is no booking system yet (milestone M4)**, so only a sample booking (reference `JB-DEMO`, marked "Sample") shows a result; any other reference says online tracking is not open yet and offers a call. Nothing is sent anywhere. In M4 the lookup becomes a real request, checked against the phone number.
- **Terms, Privacy and Refund policy** (`/terms`, `/privacy`, `/refunds`, not in search results): the footer links to them, but the text is the owner's to provide (the plan lists the refund and cancellation policy and the terms among the things we still need). Each page says honestly that it is being prepared and offers a way to ask. No legal text was invented.

The programme, inclusions, hotels and departures are **sample content** (marked) until the agency confirms them; they will come from the Staff Portal (departures, packages) in M2 and M7. Separate package pages (`/umrah/[package]`) and a Hajj version follow when real data exists.

### Gallery and tab content (owner request, built as a preview)

**Gallery** (`/[lang]/gallery`, in the main menu between Hotels & transport and About us): a modern photo page meant to impress new customers and send them to a request. A hero, a mosaic of featured photos, filter chips by category (only categories that have photos show), a masonry of every photo (two columns on phones), a full-screen viewer (arrow keys and buttons, Escape closes, a "Plan a trip like this" button that opens the request for that photo's service) and the trip videos below. All photos are in the page HTML, so it works and is indexed without JavaScript; only the filter and the viewer use a small script. A short photo strip with a link to the gallery also appears on the home page and on the Umrah, Hajj, Hotels, Tours and About pages.

**The lens canvas (built).** Below the light "Featured moments" mosaic, the gallery is one canvas of photo cards that you drag (with a glide), zoom (25% to 200%: wheel, pinch, buttons, keys) and bend with a **Lens** slider, so the grid curves like a wide-angle lens: flat in the middle, curved at the edges. Floating controls: All / Featured, Shuffle, Loop (the grid repeats in every direction; on by default because ten sample photos would leave the canvas mostly empty), the lens slider with its percentage, zoom - / 100% / +, and expand (the browser's full screen, or the window on iPhone). Above it: the count, search, an albums filter with a badge and chips, and sort. A click (not a drag) opens the same viewer as the rest of the gallery. The viewer has the canvas's look: a light surface, the photo as one large rounded card at its own shape (never cropped), floating white pills for the counter, album, full screen and close, the caption with "Plan a trip like this" on a white card, and a filmstrip of small cards; previous and next by buttons, arrow keys or a swipe, and the page behind does not scroll while it is open. It is drawn by one WebGL 2 shader (no library, about 14 KB gzipped, loaded only on this page), draws only while something moves, and has fallbacks: without WebGL 2 the plain album browser takes its place, and every photo is also in the page HTML (`<noscript>`) and as a list for keyboards and screen readers. Reduced motion means no glide and instant zoom. Code: `frontend/src/components/gallery/lens/` (maths and filters are unit-tested; `AGENTS.md` says how to test it in a browser).

**Where the photos come from (built).** Staff add them in the Staff Portal (Website > Gallery photos): upload a photo, tap the point that must stay visible when it is cropped, choose a category and the service "Plan a trip like this" asks for, write a caption in each language (English is required, a language left empty falls back to English), mark favourites (they feed the mosaic and the strips), set the order and show or hide it; the site updates within a second or two like every other content type. The photo is checked and re-saved on the server (see `docs/plan/05-architecture.md`, "Website content") and served from the site's own address as `/media/<key>` through `next/image`. A development database gets ten sample photos from `npm run db:seed`; a production one starts empty and the gallery section hides until there are photos. Albums ("Umrah, October 2026") are not built: the category does that job.

**What every tab now contains** (texts in `extras` of the six dictionaries; each page has an "On this page" row of anchors):

| Tab | Added |
| --- | --- |
| Umrah | Levels (Economy, Standard, Ramadan), the Umrah step by step, who can travel (families, women, elderly, groups), packing list, four more questions |
| Hajj | The Hajj journey (register to return), what to know before registering, the days of Hajj, packing list, four more questions |
| Flights | Where we fly, more than a ticket (groups, changes, assistance, bundles), before you book, more questions |
| Visas | Visas we handle (Umrah, Dubai 30 and 60 days, others on request), how to avoid delays, more questions |
| Hotels & transport | Choose your stay (by distance), room types, transport for every step, more questions |
| Tours | The packages and their pages (above), the other places, how the halal planning works, best time to go, questions |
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

## What staff manage themselves (Staff Portal > Website)

Rule: anything a visitor sees that changes over time is edited in the Staff Portal, by the CEO and by every staff member who has the Website area (on by default; the CEO can switch it off per person). Each screen says in the person's language what is on the website now, and every change is written to the audit log.

| Content | Where | Status |
| --- | --- | --- |
| Gallery photos (upload, focus point, category, captions, favourites, order, show/hide) | Website > Gallery photos | Built |
| Trip videos (paste a YouTube, TikTok or other link and say whether it is a phone video or a wide one; the cover of a YouTube or TikTok video is saved once on our server, for the others staff upload one) | Website > Trip videos | Built |
| Traveler stories (name, quote per language, optional video and its shape, consent) | Website > Traveler stories | Built |
| Announcement posters (picture, title, service, link, dates) | Website > Announcements | Built |
| Phones (with WhatsApp and Telegram switches), emails, address, map link, opening times, social links, licence number | Website > Contact details | Built |
| Questions and answers (FAQ): topic, question and answer per language, order inside a topic, show/hide | Website > Questions and answers | Built |
| Umrah departures: level, departure and return day, seats in all and taken, distance of the Makkah hotel, what is included, show/hide (days and seats left are worked out; a departure leaves the site after its date) | Website > Umrah departures | Built |
| Umrah levels (Economy, Standard, Ramadan...: name per language, order, show/hide) that every departure belongs to | Website > Umrah levels | Built |
| Tour packages inside Ethiopia (photo with focus point and credit; name, short description, place, label, full experience, what it includes and why choose it per language; filter group, days, nights, rating; shown on the home page; order; show/hide) and the list of other places | Website > Tours in Ethiopia | Built |
| Page texts: the home page's About, "why us" and "how it works" sections, the About page (subtitle, story heading, mission, vision, quote), and the Terms, Privacy and Refund pages; each text in six languages | Website > Page texts | Built |
| Home hero text and photos, the service pages' hero photos, and the texts of the service pages (included, itinerary, hotels, documents...) | not yet in the portal: still written in the six dictionaries and `content/` files | Next |

**Umrah departures, levels and tours.** A level is a row of `packages` (service Umrah) and a tour is a row of `packages` (service tour) with its photo in `package_media`; a departure is a row of `departures` that belongs to a level. The website lists only departures that are switched on, have not left yet and belong to a shown level, soonest first, with the seats **left** (never the capacity, the bookings or a price); the home page shows the first three and the Umrah page the planner with all of them. With no departure the Umrah page says so and offers the request form and the phone, and the home section is left out. A tour without a photo is shown with a plain card until staff upload one. A level that has departures or bookings, and a departure or tour that a booking refers to, cannot be deleted (hide it instead). The three levels, the thirteen other places and, in development only, four sample departures and the three sample tours are loaded by the seed once and never brought back after people delete or change them.

**Page texts.** Each text has a fixed place (its dotted key, such as `why.items.licensed.title`, is also its place in the dictionaries; the list is `pageTextGroups` in `@jebel/shared`) and staff change only the words: the home page's About (heading, story, mission), the four "why us" items, the four "how it works" steps with their heading and subheading, the About page's subtitle, story heading, mission, vision and quote, and the three legal pages. They start as the website's own wording in six languages (loaded once, never overwritten) and a heading keeps its `*accent*` stars. A text always keeps its English wording. The legal pages start with no text, because it is the owner's to provide: until it is written the page says it is being prepared and is kept out of search results; once written it is shown in the visitor's language (English where there is none), in plain text where a line starting with `##` is a heading and an empty line starts a paragraph (nothing is ever read as HTML), and emptying the English box takes it down again.

**Questions and answers.** The 38 questions the site already carried (in all six languages) were loaded into the database once, so the portal starts with what the website says today. Each question has a topic: **General** and **Umrah** (shown together on the FAQ page under "General and Umrah", and on the Umrah page), **Hajj**, **Flights**, **Visas**, **Hotels and transport** and **Tours**. The FAQ page lists every topic that has a published question, and each service page shows its own topic, so one edit changes every page that shows that question. The first five General questions are also the home page's "Questions people ask". A topic with no published question simply leaves its section out. The questions built into the dictionaries are only a fallback for the moment the API cannot be reached.

How it works: staff save, the API stores it (text per language; pictures on the server, never as a link to another site) and tells the website to refresh the pages that show it. If the API cannot be reached, the photo, video, story and poster sections hide for a few seconds (and come back by themselves) instead of the page failing, and the contact details fall back to the built-in ones in `frontend/src/content/agency.ts`, so a phone number never disappears.

## What is static and what is live

| Part | How it is served |
| --- | --- |
| Information pages, packages, visas, offers, FAQ | Static; refreshed within seconds when staff publish |
| Seats left and departure status | Short cache (about a minute), refreshed on every hold or booking |
| Request forms | Static page; the form is a small interactive part |
| Tracking page | Live, only after reference + phone |
| My trips (phase 2) | Live, separate area, after SMS login |
