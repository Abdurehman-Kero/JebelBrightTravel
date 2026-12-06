# 5. Architecture

## Overview

```
  Customers (phones)                        Staff (office PCs, phones)
         │                                          │
   CDN (Cloudflare)                                 │
         │                                          │
 ┌───────▼──────────┐                      ┌────────▼─────────┐
 │ Website          │                      │ Staff Portal     │
 │ Next.js, static  │                      │ Next.js, login   │
 │ jebelbright...   │                      │ staff.jebel...   │
 └───────┬──────────┘                      └────────┬─────────┘
         │ public API + revalidate hook             │ staff API (session)
         └──────────────────┬───────────────────────┘
                    ┌───────▼────────┐
                    │ API (NestJS)   │── SMS provider, email
                    │ rules, jobs    │── payments, Telegram (phase 2)
                    └──┬─────────┬───┘
            ┌──────────▼─┐   ┌───▼────────────────────────────┐
            │ PostgreSQL │   │ File storage (S3-compatible)   │
            └────────────┘   │ public: website photos         │
                             │ private: passports, receipts   │
                             └────────────────────────────────┘
```

## Repository layout (target)

| Folder | Contents | Status |
| --- | --- | --- |
| `frontend/` | Website | exists (foundation) |
| `staff/` | Staff Portal (Next.js) | exists: every screen runs on the database (M5 core) |
| `backend/` | API, `prisma/` (data model, migrations, seed) | exists: data model and seed done (M2), endpoints to come |
| `packages/shared/` | Shared zod schemas and types (one definition of a booking for the forms, the API and the portal), brand tokens CSS, constants | exists (M2): vocabulary, stage rules, money, phone, reference, translated text. Brand tokens CSS later |

Why the Staff Portal is a separate app (D5): the website stays small and static by construction, while staff screens are interactive and heavier; staff login cookies live on another subdomain, so a problem on the public site cannot act as staff; each app can be deployed on its own.

## Rendering and caching

| Area | Strategy |
| --- | --- |
| Website information pages | Static shell; API data read inside `use cache` with tags (built: `gallery`, `videos`, `stories`, `offers`, `faq`, `site`; planned: `packages`, `package:<slug>`, …) |
| Publishing in the Staff Portal | The API calls the website's `/api/revalidate` with the changed tags (`REVALIDATE_SECRET` on both sides); the tags expire at once, so the next visit of each page builds it fresh and everyone sees the change (about half a second to a second after saving) |
| Seats left | Short cache (about 60 s) plus a tag refresh on every booking |
| Forms | Static page; submitted through Server Actions (works even if JavaScript fails); files go straight to storage with a signed upload URL |
| Tracking, My trips | Dynamic, isolated in their own routes inside `<Suspense>` |
| Staff Portal | Dynamic, behind login; tables paginated on the server |

## Languages

| App | Languages | How |
| --- | --- | --- |
| Website | English (default), Afaan Oromoo, Amharic, Arabic (RTL), Somali, Tigrinya | Language in the URL (`/en`, `/om`, `/am`, `/ar`, `/so`, `/ti`); every page prerendered per language; switch via the bottom-left language pill |
| Staff Portal | English, Afaan Oromoo, Amharic, Arabic (RTL) | Saved per staff member in their profile (no language in the URL); switch via the pill at the bottom of the sidebar |
| SMS, email, PDFs | The customer's language (PDFs add English) | Templates per language; PDFs rendered from HTML for Ethiopic and Arabic text |

Both apps use the same translation-file format, checked in tests so no key is missing in any language. Layouts use start/end (logical) spacing so Arabic mirrors correctly.

## Data model

Main entities (fields shortened). Money is stored as **whole santim (integers)**, never as decimals. Translated fields are stored per language (`{ en, om, am, ar, so, ti }`) with a review state per language, and English as the fallback. **Prices are internal** (D1): the public API uses its own response shapes with no price fields, and a test fails if one ever appears.

**People**

| Entity | Key fields |
| --- | --- |
| StaffUser | name, email, phone, role (`admin` = CEO or `staff`), areas (the choosable areas switched on: `customers`, `umrah_hajj`, `payments`, `website`, `reports`), interface language (en / om / am / ar), active, last login |
| Customer | name, phone (unique, normalized to +251…), email, language, city/country, source (web / phone / office / referral), consent, notes |
| Traveler | customer link, name as in passport, gender, date of birth, nationality, passport number, passport expiry, relation to the booker |

**Catalog**

| Entity | Key fields |
| --- | --- |
| Service | key (umrah, hajj, visa, flight, tour, hotel, transport), sale mode, texts, document checklist, active, order |
| Package | service, slug, title / summary / itinerary (translated), length, inclusions and exclusions, hotels (city, stars, distance to the Haram), photos, deposit rule, hold hours, status (draft / published / archived), featured |
| Departure | package, dates, capacity, seats held and sold, booking deadline, status (open / few seats / full / closed), flight details, group leader |
| PriceOption (internal) | departure or package, room type, adult / child / infant price, currency; used to pre-fill quotes, never sent to the website |
| VisaProduct | country, type, length of stay, processing time, internal price, checklist, active |
| ServiceFee (internal) | service, default fee, quote validity hours |

**Bookings and money**

| Entity | Key fields |
| --- | --- |
| Booking | reference, service, sale mode, customer (booker), stage, payment status, totals (total, paid, balance), deposit and due dates, departure, request details (per-service schema), assignee, source, language, received and price-sent times, lost or cancel reason |
| BookingTraveler | booking, traveler, price option, price, checklist states, room |
| Quote | booking, version, lines (pre-filled from internal prices; changes need a reason), total, deposit, valid until, status (draft / sent / accepted / expired / declined), accepted via (tracking page / phone) |
| Payment | booking, amount, method (bank transfer / mobile money / cash / online), bank or channel, payer, transaction reference, receipt file, status (submitted / verified / rejected), recorded by, verified by |
| Refund | booking or payment, amount, reason, status, processed by |
| TimelineEvent | booking, type (stage, note, message, file, payment), visible to customer or not, actor, text, time |

**Operations**

| Entity | Key fields |
| --- | --- |
| Document | owner (traveler / booking / customer), type (passport, photo, vaccination, visa, ticket, receipt, voucher, other), file key, size, status (received / verified / rejected), expiry, uploaded by |
| VisaApplication | booking traveler, visa product, status, submitted and decided dates, visa number, file |
| FlightTicket | booking traveler, airline, PNR, ticket number, segments, fare, file, status (issued / void / refunded) |
| Voucher | booking, type (hotel, transport, tour), supplier, confirmation number, dates, file |
| Group, RoomAssignment | departure, leader, rooms (type, number, travelers) |
| Supplier (optional) | name, type, contacts (for cost tracking later) |

**Content and system**

| Entity | Key fields |
| --- | --- |
| Page, HomeSection | slug, content blocks (translated), SEO fields, status, published at |
| Offer | title and text (translated), image, link, start and end, terms |
| Faq, Testimonial | translated text, service, order, published; testimonial consent |
| MediaAsset | file, width and height, alt text (translated) |
| SiteSettings | phones, emails, address, map link, hours, socials, bank and mobile-money accounts, license number, default language |
| Enquiry | name, phone, service, message, status, assignee |
| Notification | channel, recipient, template, booking, status, provider id, error |
| AuditLog | actor, action, entity, summary of the change, IP, time |
| OtpCode, Session | hashed code, expiry, attempts; staff sessions |

Booking reference format: `JB-YY-NNNNNN` (random digits, unique, easy to read out on the phone).

### As built in M2 (`backend/prisma/schema.prisma`, 32 models, 32 enums)

Where the schema differs from the sketch above, on purpose:

- **Stages** are `new_request`, `price_sent`, `pending_payment`, `confirmed`, `in_progress`, `ready_to_travel`, `traveling`, `completed`, `lost`, `cancelled` (`packages/shared/src/stages.ts` holds the allowed moves, with tests). Accepting the price moves a request to `pending_payment`; documents, visa and tickets are the traveler checklist inside `in_progress`, not stages. The Staff Portal preview's eight steps map to them: request → `new_request`, priced → `price_sent`, accepted → `pending_payment`, deposit → `confirmed`, documents / visa / tickets → `in_progress`, ready → `ready_to_travel`.
- **Booking totals:** only the agreed total is stored (`totalSantim`). What was paid is the sum of the verified payments and the balance is computed, so the three can never disagree.
- **ServiceFee** is two columns of `Service` (`defaultFeeSantim`, `quoteValidityHours`).
- **Translated text** is `Json` `{ en, om?, am?, ar?, so?, ti? }` (validated by `@jebel/shared`). The per-language review state arrives with the content workflow (M3 / M7).
- **Sign-in tables** (done, migration `staff_sign_in`): `staff_credentials` (password hash, failed attempts, lock time), and `staff_sessions` (the id is the hash of the cookie value). The sessions table holds plain-text user ids without a foreign key on purpose, so the authentication package's own contract test can run against it (staff are deactivated, never deleted). `StaffUser` holds the role (`admin` = the CEO, or `staff`, decision D12), the `areas` the CEO switched on for a staff member, and the language. **`staff_invites`** (migration `staff_access_and_invites`) holds the one-time "choose your password" links: only the SHA-256 of the token, an expiry (7 days), the time it was used, and who sent it.
- **The database refuses nonsense on its own** (CHECK, UNIQUE and FOREIGN KEY rules, proved by tests): international phone numbers, `JB-YY-NNNNNN` references, non-negative money, positive payments, a deposit never above the total, seats never above capacity, a price-list entry belonging to a package or a departure, a reason for every lost or cancelled booking, one settings row. Business rules that need to know who is acting (the person who records a payment cannot verify it, Admin excepted and logged) live in the API.
- **Money** is a `BigInt` of santim in the database and a plain number in code (`@jebel/shared`: `birrToSantim`, `formatBirr`, `santimFromBigInt`).

### Website content (built: `backend/src/modules/website/`)

The Staff Portal's Website area edits what the public site shows; the site reads it from the API.

- **Tables** (migration `website_content`): `gallery_items` (photo, category, service, focus point, caption per language, favourite, order, published), `videos` (the video's provider, the platform's id and its address, category, duration, title per language, cover, order, published), `testimonials` (the traveler stories: now with an optional video, duration, longer text and cover), `offers` (announcement posters, with start and end dates and a status), `faqs` (questions and answers, see below), `site_settings` (one row: phones, emails, address, map link, opening times, social links, licence number and the list of other tour places), `site_texts` (the page texts: a key and the text in every language; migration `site_texts`, with a CHECK that the text has English wording) and `media_assets` (every uploaded picture). Umrah levels, tours and departures live in the booking catalogue's own tables (migration `departures_and_tours`): a level is a `packages` row (service Umrah), a tour a `packages` row (service tour) with its photo in `package_media` (migration `tour_details` added the place, label, filter group, nights, rating in tenths, full description, why choose it and photo credit; what it includes uses `inclusions`), and a `departures` row belongs to a level; the migration added `packages.position/focus_x/focus_y`, `departures.hotel_distance_m/includes` (enum `package_include`: visa, flights, hotels, transport, guide) and CHECKs (focus 0 to 100, hotel distance 0 to 50 000 m, a return not before the departure). `staff_users.areas` now defaults to include `website`.
- **Pictures.** The browser sends the file to `POST /api/staff/admin/website/media` (12 MB at most). The API checks that it really is an image (by its content, not its name), stands it upright, **removes all hidden data (camera, location)**, shrinks it to 2000 px wide at most, saves it as WebP and names it after its content (`<hash>.webp`, so the same picture is stored once). It is served as `GET /api/public/media/<key>` with a one-year `immutable` cache, and the website forwards `/media/<key>` to it, so every picture comes from our own address (nothing hotlinked, no `remotePatterns`). Storage is `@nestjs/storage`: `STORAGE_DRIVER=local` (a folder, `STORAGE_ROOT`) in development, `s3` (any S3-compatible bucket such as Cloudflare R2) in production. A picture still used somewhere is never deleted.
- **Videos: YouTube, TikTok or any link** (migrations `video_links` and `video_link_checks`). A video is saved as a *provider* (`youtube`, `tiktok` or `link`), the platform's own *id* (exactly for `youtube` and `tiktok`: that is what the website builds the player from) and its *address* (always kept, for "Open on ..."); the database refuses a combination that does not agree. `parseVideoLink` in `@jebel/shared` reads whatever a person pastes (every YouTube form, TikTok addresses with their tracking parameters removed, any other `https` address; it refuses `javascript:`, passwords in addresses, IP addresses...). The app's TikTok short links (`vm.tiktok.com/...`, `tiktok.com/t/...`) carry no id, so `VideoLinksService` follows them once when the video is saved, reading only the redirect and only to TikTok's own addresses (a dead link leads to TikTok's home page, an unreachable TikTok is skipped: the link then simply opens on TikTok). **Covers:** a YouTube cover is downloaded once by the API into our storage when the video is added, and so is a TikTok cover: TikTok's oEmbed returns no thumbnail and its link-preview tags are shown only to preview crawlers (checked 2026-11-29), but the video's own public page carries the cover's address in its data block (`__UNIVERSAL_DATA_FOR_REHYDRATION__`, `webapp.video-detail`), also for a client that says honestly who it is (`JebelBrightTravel-cover-fetch`; the API never poses as a browser or a crawler). `tiktok-cover.ts` reads it only from tiktok.com, checks that the data is about that video, accepts only addresses on TikTok's picture servers, and the picture goes through the normal upload pipeline (checked, stripped, resized, WebP). It is best effort and can break when TikTok changes its page: then a video simply has no cover; saving it again from the edit form, or the portal's "Get the cover" button (`POST videos/:id/cover`, `stories/:id/cover`), tries again, and staff can always upload one. Other links give none, so staff upload it. **Playing:** YouTube in our own controlled player, TikTok in TikTok's embedded player (`player/v1/<id>`, a sandboxed iframe, tap only), any other link as a card that opens it; nothing third-party loads before a tap (see the website rules).
- **Endpoints.** Staff: `/api/staff/admin/website/...` (`media`, and per kind: `gallery`, `videos`, `stories`, `offers`, `faq`, `levels`, `tours` and `departures` with list, create, update and delete, plus `reorder` for all but `offers` and `departures`, and `site`, `tour-places` and `texts`), every route `@RequiresArea('website')` and every change in the audit log. Public: `GET /api/public/{gallery,videos,stories,offers,faq,departures,tours,texts,site,media/:key}` with `@PublicCache`; they return only published items (offers only between their dates, stories only with the traveler's consent) and never a price. `departures` lists shown departures of shown levels that have not left (`departure_date >= today`), soonest first, with `{ id, level, date, days, seatsLeft, hotelDistanceM, includes }`: no capacity, no bookings, no price; `tours` answers `{ tours, places }`: every published tour with its page (slug, name, short description, place, label, filter group, days, nights, rating, full experience, included lines per language, why choose it, photo or null with its credit, focus point, home page mark).
- **Umrah departures, levels and tours** (`packages-content.service.ts` for the levels, `tours-content.service.ts`, `departures-content.service.ts`, `catalog-admin.controller.ts`). A departure's *status* follows from "shown" and the seats: `closed` (not shown), `full` (none left), `few_seats` (under 5), `open`; seats left = capacity - held - sold ("held" is for waiting quotes, set by the booking system; until bookings exist staff type "seats taken"). The length in days is the return day minus the departure day. Errors the portal translates: `has_departures`, `in_use` (bookings refer to it), `unknown_level`, `invalid_dates`, `seats_over_capacity`. Seed: `prisma/seed/umrah-levels.ts` (the three levels, only in a database that has none), `reference.ts` (the places), and the sample departures in development. The 14 domestic tour packages are content in `backend/content/domestic-tours/` (texts in six languages and photos), put in once by `prisma/seed/tours.ts`: the development seed, and `npm run content:tours -w backend` for the online database; it completes records that already exist in place and never overwrites a completed one.
- **Page texts** (`texts-content.service.ts`, `texts-admin.controller.ts`). The editable texts are fixed in code (`pageTextGroups`, `pageTextKeys` in `@jebel/shared`): `GET .../texts` lists every one with what is saved (or null), `PUT .../texts/:key` saves `{ value: { en, om?, ... } }` (empty languages dropped, English required; only a legal page's text may be emptied, which deletes its row), every change is audited (`website.text.updated` / `cleared`) and refreshes tag `texts`. `GET /api/public/texts` returns `{ key: text }` for the saved ones. The website puts them into the dictionary of the visitor's language (`applyPageTexts`, `getPageDictionary()` for the home, About and legal pages), so a text with no row, or an API that cannot be reached, shows the built-in wording. The starting rows come from `backend/prisma/seed/page-texts.json` (a copy of the dictionaries' wording, six languages, like the FAQ's `faq.json`) and only missing rows are created.
- **Questions and answers.** Table `faqs` (a question and an answer as translated text, the service it is about or none for General, a position, published). The topics are `faqTopics` in `@jebel/shared`: `general`, `umrah`, `hajj`, `visa`, `flight`, `hotel` (hotels and transport), `tour`. The website's FAQ page, each service page and the home page's five questions all read `GET /api/public/faq` (tag `faq`) through `frontend/src/lib/faq.ts`. Reordering sends the ids of one topic; a question moved to another topic joins its end. The starting 38 questions come from `backend/prisma/seed/faq.json` (copied once from the website's dictionaries, six languages).
- **Refreshing the site.** After every change the API sends `POST <FRONTEND_URL>/api/revalidate` with the tag (`gallery`, `videos`, `stories`, `offers`, `faq`, `departures`, `tours` or `site`) and the `x-revalidate-secret` header. It never makes the staff member's save fail: if the site cannot be reached the API logs a warning, and the site refreshes by itself within about two minutes (its `cacheLife`).
- **Settings:** `FRONTEND_URL`, `REVALIDATE_SECRET` (the same value in the website's environment; development uses a built-in one on both sides), `STORAGE_DRIVER`, `STORAGE_ROOT`, `S3_*` (all in `backend/.env.example`; production refuses to start with local storage and no `STORAGE_ROOT`), and `API_ORIGIN` for the website (`frontend/.env.example`).
- **The website's side:** `frontend/src/lib/content.ts` (one cached function per kind; an unreachable API gives an empty list cached for 15 seconds, so a section hides instead of the page failing) and `frontend/src/lib/contact.ts` (the contact details, with the built-in `content/agency.ts` values filling any part still empty). Components that show a phone number or a chat link are async server components and read them through `getContact()`; a chat app no phone is switched on for is left out.
- **Tests:** `backend/test/website.e2e-spec.ts` (access by role and area, upload processing, every kind, the audit log, no prices in public answers), `website-faq.e2e-spec.ts`, `website-catalog.e2e-spec.ts` (levels, departures, tours and places: access, validation, status, deletion refusals, public shape, database CHECKs), `website-texts.e2e-spec.ts` (page texts: access, validation, legal pages, public shape) and `website.spec.ts`; the video link rule has its tests in `packages/shared` (`video-link.test.ts`), the short-link lookup in `video-links.service.spec.ts`, and the portal's live explanation in `video-link-kind.test.ts`. Development databases get sample content from `backend/prisma/seed/content.ts` (never in production); the agency's real contact details come from the reference seed, which also runs in production.

### Back-office areas (built: `backend/src/modules/{customers,umrah-hajj,payments,reports}/`)

The Staff Portal's Customers, Umrah & Hajj, Payments and Reports areas read and change the booking tables through four small modules; each controller is `@RequiresArea('customers' | 'umrah_hajj' | 'payments' | 'reports')`, so the CEO opens all of them and staff only the ones switched on (Customers and Umrah & Hajj are on by default). Everything is `no-store` and internal: money in santim, prices only in the Umrah & Hajj departure answer.

- **Customers:** `GET /api/staff/customers?q&page` (search name, email or part of the phone; 25 a page), `GET .../:id` (travelers with `passport` = missing, expired, expiring within six months or ok, bookings with paid amounts), `PATCH .../:id` (name, email, language, city, notes; the phone is never changed; the audit line lists field names, not values).
- **Umrah & Hajj:** `GET /api/staff/umrah-hajj/departures?scope=upcoming|past`, `GET .../departures/:id` (bookings that still count, travelers with documents, visa, ticket and passport state, internal price options), `PATCH .../departures/:id` (group leader, phone, flights as text, kept in `flightDetails`), `GET .../departures/:id/manifest.csv` (a UTF-8 CSV with a byte-order mark that Excel opens; a text that would run as a formula is defused: `src/common/csv.ts`).
- **Payments:** `GET /api/staff/payments?status=submitted|verified|rejected&page` with the summary (counts, verified today and this month by method), `POST .../payments` (record, status `submitted`), `POST .../:id/verify` and `.../:id/reject` (a reason of 3 to 300 characters). Rules: only a `submitted` payment can be checked (one conditional statement, so two people pressing Verify at once cannot both win); a payment cannot be verified by the person who recorded it (`own_payment`); verifying recalculates `bookings.paymentStatus` from the verified payments (`payment-status.ts`) and adds a history step. Errors the portal translates: `own_payment`, `not_submitted`, `unknown_booking`, `booking_closed`.
- **Reports:** `GET /api/staff/reports?from&to` (calendar days; the last 90 days by default; at most five years) and `GET .../reports/bookings.csv`. The sums are the pure `reports.calc.ts`: requests are the bookings REQUESTED in the period, money is the payments VERIFIED in it; conversion is won out of won + lost; "still to collect", the departure load and the workload are as of now.

### Staff Chat (built: `backend/src/modules/chat/`)

One table, `chat_messages` (sender, recipient, body, optional reply, `readAt`, `editedAt`, per-side "deleted for me" flags, `pinnedAt`, `forwardedFrom`), and the routes under `/api/staff/chat` for the Staff Portal's Chat: the CEO and every staff member are on each other's list by default, write one-to-one like Telegram, see one tick (sent) or two (seen), reply to, copy, edit, pin, forward and delete a message (for themselves, or for both when it is their own) and clear a conversation, and get an unread badge. It is plain HTTP that the screen reads again every few seconds while visible (no websocket to host or secure); a conversation is visible to its two people only. Files (pictures, PDF, Office documents, text, zip, audio, video: up to 10 MB) and voice messages travel as one `attachment` on a message; the file is kept in the private storage and only the two people can open it. Not built: groups, push notifications.

### Website requests and the Inbox (built: `backend/src/modules/{requests,inbox}/`)

`POST /api/public/requests` (public, throttled, honeypot, 5 a phone per hour) turns the "Ask for your price" form into a customer (by phone) and a `new_request` booking with source `web`, and returns the reference. Optional email alert to `REQUEST_NOTIFY_EMAILS` through `SMTP_URL`. The Inbox endpoints (`GET /api/staff/inbox?tab=price|hajj|messages|sent`, `GET .../counts`, `POST .../requests/:id/take|price|lost`, `POST .../messages/:id/handled`) are open to every signed-in staff member; each change is a conditional update, so two people never both take or price the same request.
- **Tests:** `backend/test/back-office.e2e-spec.ts` (access by area, every screen's data, validation, the payment rules including the two-people race, the CSVs, the audit log) and unit tests for `passport.ts`, `csv.ts`, `payment-status.ts` and `reports.calc.ts`. Development databases get three invented payments waiting to be verified (`samplePendingPayments` in `prisma/seed/sample-data.ts`).

## API outline

Validation schemas live in `packages/shared` and are reused by the forms, the API and the portal.

- **Public (no login, rate limited):** site settings, services, packages, departures, visas, offers, FAQ, testimonials, pages (cached with `@PublicCache`, never any price); create a package request, a price request, a visa application, an enquiry; get a signed upload URL and confirm the upload; track (reference + phone); upload a receipt; accept a quote.
- **Staff (session + a permission check per route):** bookings, travelers, documents (short-lived signed download links), quotes, payments, refunds, visas, tickets, vouchers, departures, groups, manifests, customers, catalog and content with publish, media, reports, staff accounts, settings, audit log. A route is marked `@AdminOnly()` (settings, adding people) or `@RequiresArea('payments')` (and the like); `canAccess` in `@jebel/shared` is the one rule the API and the Staff Portal both follow.
- **Webhooks (phase 2):** payment gateway callbacks, with signature checks.

## Integrations

| Need | Recommendation | Phase |
| --- | --- | --- |
| SMS | An Ethiopian SMS API (for example AfroMessage, or ethio telecom bulk SMS) with an approved sender name; Unicode messages for Ethiopic and Arabic text | 1 |
| Email | Domain email (info@…) + a transactional email service (Resend, Amazon SES or SMTP) | 1 |
| Chat | Telegram and WhatsApp links (no widgets, no scripts) | 1 |
| Maps | A static map image + an "Open in Google Maps" link (no map script) | 1 |
| File storage | S3-compatible (for example Cloudflare R2): public bucket for photos (built: the `photos` disk of `@nestjs/storage`, a local folder in development), private bucket for documents (with the booking requests, M4) | 1 |
| Analytics | Plausible or self-hosted Umami | 1 |
| Errors and uptime | Sentry (or self-hosted GlitchTip) + an uptime monitor | 1 |
| Online payments | Chapa (mobile money such as Telebirr and CBE Birr, plus cards; confirm current methods); Telebirr direct later if fees justify it | 2 |
| Staff alerts | Telegram bot posting to a staff group | 2 |

- **Staff login (decided, built):** `@nestjs/authentication`, Nest's own package, chosen over Better Auth after a short test. It plugs into Nest's guards (every route needs sign-in unless marked `@Public()`), keeps its state in our tables through a small Prisma store (`backend/src/modules/auth/staff-auth.store.ts`), and has cross-site protection and session rotation built in. It ships a contract test for stores, which our store passes, including the parallel cases. It is young (0.1.x), so the store and the sign-in flow have their own end-to-end tests (`test/auth-store.e2e-spec.ts`, `test/staff-auth.e2e-spec.ts`). **Customers do not sign in** (foundation question 5: staff only); the customer-facing parts use the booking reference and phone number.
- **Background jobs** (reminders, retries, document clean-up, exports) run inside the API with `@nestjs/schedule` and a database-backed outbox, so no extra server (Redis) is needed at launch.
- **PDFs** (receipts, invoices, vouchers) follow the letterhead design and are rendered from HTML, so Ethiopic and right-to-left Arabic text display correctly; manifests export to Excel.

## Security and privacy

- Passport scans, photos and receipts are **private**: a separate bucket, reached only through the API with permission checks; download links last minutes; every view is logged.
- Staff login: password (scrypt with the OWASP minimum settings, N=2^17; the package has no Argon2id, and OWASP lists scrypt as acceptable; the hash records its settings, so they can be raised later and old hashes are upgraded at sign-in) There is no second step: no authenticator app and no codes, for anyone (removed as unnecessary friction for a small team). Sessions are httpOnly, Secure, SameSite=Lax cookies (`__Host-sid`) that end after 12 hours or 2 hours idle; the Staff Portal's origin is the only one allowed to send them (CORS and `enableCsrfProtection`). Five wrong passwords lock the account for 15 minutes (429), the sign-in routes allow 10 tries a minute per address, and wrong and unknown emails get the same answer in the same time. **Accounts** are made by an administrator, never by self-registration: `npm run staff -- create` (the first Admin is made this way on a new server), `reset-password`, `reset-two-step` (lost phone), `deactivate`; a new or reset account has a temporary password that must be replaced at the first sign-in (at least 10 characters, not a common one, not the email), and every action is audited. Forgot-password by email waits for the notification sender (M4); until then an administrator resets it.
- Public forms: rate limits and a hidden honeypot field; an invisible CAPTCHA (Cloudflare Turnstile) only if spam appears; SMS code attempts limited.
- Least privilege by role; payments need a second person to verify.
- Retention: documents are deleted a set time after the trip (for example 6 months; the owner decides). Consent is recorded at booking. The privacy policy follows Ethiopia's personal data protection law (Proclamation No. 1321/2024; obligations to confirm with a lawyer).
- Backups: daily database and file backups stored off the server; restore tested monthly.
- HTTPS everywhere, security headers, regular dependency updates, audit log for all staff actions.

## Performance budgets

Website, measured on a mid-range Android phone over 4G:

| Metric | Budget |
| --- | --- |
| Largest Contentful Paint | ≤ 2.0 s (never above 2.5 s) |
| Interaction to Next Paint | ≤ 200 ms |
| Cumulative Layout Shift | ≤ 0.05 |
| JavaScript per page (gzipped) | ≤ 200 KB (179 KB is the framework itself); request steps ≤ 260 KB |
| CSS (gzipped) | ≤ 25 KB |
| Fonts | Only the page's own script: Latin pages 3 files ≤ 60 KB; Ethiopic and Arabic pages ≤ 150 KB (larger alphabets) |
| Hero image | ≤ 120 KB |
| First view of the home page, everything | ≤ 500 KB |
| Lighthouse mobile performance | ≥ 95 |
| Scrolling | smooth: no long tasks while scrolling |

Staff Portal: lists and search answer in under 1 s with 10,000+ bookings.

## Hosting and environments

- **Production (recommended for cost and simplicity):** one VPS (about 4 vCPU / 8 GB) with Docker Compose running the website, Staff Portal, API and PostgreSQL behind Caddy (automatic HTTPS). Cloudflare in front for DNS, CDN and DDoS protection; Cloudflare R2 for files and backups. This keeps foreign subscriptions paid in USD to a minimum.
- **Staging:** a smaller copy for testing and owner review before every release.
- **Development:** the existing `npm run dev`, plus PostgreSQL in Docker (`docker-compose.yml`, `npm run db:up`, port 5440; its password belongs to that local container only).
- **Alternative** if the budget allows: managed hosting (for example Vercel + Neon + Render). Decide with the owner.

## Testing

- Unit tests for prices, deposits, seat holds and stage changes.
- API end-to-end tests for each module.
- Browser tests (Playwright) for the critical flows: book Umrah, request a flight price, apply for a visa, track a booking, staff verify a payment.
- Every visible change checked at phone width (390 px) and desktop; Lighthouse and accessibility checks on key pages before each release.

### Bookings (built: `backend/src/modules/bookings/`)

Prices come from the departure's price list (`bookings.pricing.ts`; `POST .../:reference/departure`, `GET .../:reference/departures`, `roomType` and `kind` on `PATCH .../travelers/:id`; a price that differs from the list total needs a reason, `reason_needed`). `GET /api/staff/bookings?view&q&service&page` (saved views `all|mine|price|payment|docs|departing|expiring|visa`, search in reference, customer, phone digits, travelers and what was asked; 25 a page; the same filters count the tabs and the Today numbers), `GET .../today`, `GET .../:reference` and `POST /api/staff/bookings` (a booking made by staff). Actions `POST .../:reference/{price,accept,advance,checklist/:step,lost,entries,assign}` and `PATCH .../travelers/:id`, each a single conditional update with a history line and an audit line. Open to every signed-in staff member (no area switch); recording a deposit goes through Payments (area), and verifying it moves `pending_payment` to `confirmed`. The portal shows the eight real stages; documents, visas and tickets are the traveler checklist inside `in_progress` (`preparationStep`, `checklistComplete` in `@jebel/shared`).

### Customers' documents (built: `backend/src/modules/documents/`)

Private files on a booking: `POST /api/staff/bookings/:reference/documents` (multipart), `GET /api/staff/documents/:id/file`, `POST .../:id/decision`, `DELETE .../:id`. They live on their own storage disk (`STORAGE_ROOT/documents`, or the separate private bucket `S3_PRIVATE_BUCKET`), under random names, and are reached only through a signed-in request; every opening goes to the audit log. A traveler's documents status follows the checks (passport and photo checked = complete).
