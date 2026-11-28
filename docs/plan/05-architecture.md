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
| `staff/` | Staff Portal (Next.js) | exists: design preview on sample data (M1) |
| `backend/` | API, `prisma/` (data model, migrations, seed) | exists: data model and seed done (M2), endpoints to come |
| `packages/shared/` | Shared zod schemas and types (one definition of a booking for the forms, the API and the portal), brand tokens CSS, constants | exists (M2): vocabulary, stage rules, money, phone, reference, translated text. Brand tokens CSS later |

Why the Staff Portal is a separate app (D5): the website stays small and static by construction, while staff screens are interactive and heavier; staff login cookies live on another subdomain, so a problem on the public site cannot act as staff; each app can be deployed on its own.

## Rendering and caching

| Area | Strategy |
| --- | --- |
| Website information pages | Static shell; API data read inside `use cache` with tags (`packages`, `package:<slug>`, `faq`, `site`, …) |
| Publishing in the Staff Portal | The API calls the website's `/api/revalidate` with the changed tags; pages update for the next visitor |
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
| StaffUser | name, email, phone, roles, interface language (en / om / am / ar), two-step enabled, active, last login |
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
- **Sign-in tables** (credentials, sessions, two-step codes) are added with the authentication library (still to be chosen after a short test). `StaffUser` already holds roles, language and the two-step flag.
- **The database refuses nonsense on its own** (CHECK, UNIQUE and FOREIGN KEY rules, proved by tests): international phone numbers, `JB-YY-NNNNNN` references, non-negative money, positive payments, a deposit never above the total, seats never above capacity, a price-list entry belonging to a package or a departure, a reason for every lost or cancelled booking, one settings row. Business rules that need to know who is acting (the person who records a payment cannot verify it, Admin excepted and logged) live in the API.
- **Money** is a `BigInt` of santim in the database and a plain number in code (`@jebel/shared`: `birrToSantim`, `formatBirr`, `santimFromBigInt`).

## API outline

Validation schemas live in `packages/shared` and are reused by the forms, the API and the portal.

- **Public (no login, rate limited):** site settings, services, packages, departures, visas, offers, FAQ, testimonials, pages (cached with `@PublicCache`, never any price); create a package request, a price request, a visa application, an enquiry; get a signed upload URL and confirm the upload; track (reference + phone); upload a receipt; accept a quote.
- **Staff (session + a permission check per route):** bookings, travelers, documents (short-lived signed download links), quotes, payments, refunds, visas, tickets, vouchers, departures, groups, manifests, customers, catalog and content with publish, media, reports, staff and roles, settings, audit log.
- **Webhooks (phase 2):** payment gateway callbacks, with signature checks.

## Integrations

| Need | Recommendation | Phase |
| --- | --- | --- |
| SMS | An Ethiopian SMS API (for example AfroMessage, or ethio telecom bulk SMS) with an approved sender name; Unicode messages for Ethiopic and Arabic text | 1 |
| Email | Domain email (info@…) + a transactional email service (Resend, Amazon SES or SMTP) | 1 |
| Chat | Telegram and WhatsApp links (no widgets, no scripts) | 1 |
| Maps | A static map image + an "Open in Google Maps" link (no map script) | 1 |
| File storage | S3-compatible (for example Cloudflare R2): public bucket for photos, private bucket for documents | 1 |
| Analytics | Plausible or self-hosted Umami | 1 |
| Errors and uptime | Sentry (or self-hosted GlitchTip) + an uptime monitor | 1 |
| Online payments | Chapa (mobile money such as Telebirr and CBE Birr, plus cards; confirm current methods); Telebirr direct later if fees justify it | 2 |
| Staff alerts | Telegram bot posting to a staff group | 2 |

- **Staff and customer login:** chosen after a short test of the auth library. Better Auth (used in addisB2B) covers passwords, two-step codes and phone codes.
- **Background jobs** (reminders, retries, document clean-up, exports) run inside the API with `@nestjs/schedule` and a database-backed outbox, so no extra server (Redis) is needed at launch.
- **PDFs** (receipts, invoices, vouchers) follow the letterhead design and are rendered from HTML, so Ethiopic and right-to-left Arabic text display correctly; manifests export to Excel.

## Security and privacy

- Passport scans, photos and receipts are **private**: a separate bucket, reached only through the API with permission checks; download links last minutes; every view is logged.
- Staff login: password (Argon2id) plus a **two-step code required** for Admin, Manager and Finance; sessions in httpOnly secure cookies on the staff subdomain; lock-out after repeated failures.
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
