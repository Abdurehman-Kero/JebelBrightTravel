# 6. Roadmap

Sizes are rough, for one developer working with AI help: **S** = a few days, **M** = 1–2 weeks, **L** = 2–4 weeks. Each milestone is re-estimated before it starts.

## Milestones

| # | Milestone | Scope | Done when | Size |
| --- | --- | --- | --- | --- |
| M0 | Foundation | Repo, apps, speed rules | Done | – |
| M1 | Design system and mockups | Brand tokens, vector logo and favicon set, fonts for the three scripts, right-to-left (Arabic) layout, bottom-left language pill, shared components; designed screens for home, Umrah package, a request step, tracking, and the staff booking detail (phone + desktop) | The owner approves the look; mockup pages meet the speed budgets | M |
| M2 | Data foundation | PostgreSQL + Prisma schema (catalog, content, customers, bookings, payments, documents), `packages/shared`, staff login with two account types (CEO and staff, with per-person access) and emailed invitations, file storage, seed script with real content | Seeded staging database; staff can sign in; tests pass | M |
| M3 | Website content | All information pages in all six languages (English, Afaan Oromoo, Amharic, Arabic, Somali, Tigrinya) from the API, reviewed by native speakers: services, packages, visas, offers, FAQ, about, contact, legal, SEO; revalidation hook live | Every page is live on staging, content approved, budgets met | L |
| M4 | Requests | Package requests, Hajj pre-registration, visa applications, price requests, uploads, confirmation, SMS and email, tracking page with price acceptance, transfer payment with receipt | A customer completes every flow on a phone, and staff receive it | L |
| M5 | Staff Portal core (**partly built early:** Customers, Umrah & Hajj departures, Payments verification, Reports, the Inbox, Today, Bookings, the booking page and New booking all run on the database; document files and the price list are what is left) | Interface in English, Afaan Oromoo, Amharic and Arabic; Today, Inbox with reply timer, Bookings list and detail, sending prices from internal price lists, history and call log, assignment, stages, lost reasons, payment verification, customers, walk-in booking, notifications | Staff can answer a request with a price and run the booking end to end without paper | L |
| M6 | Operations | Departures, groups and rooming, manifests, visa and ticket records, vouchers, checklists, reminders, PDF receipt / invoice / voucher | One real Umrah departure is prepared fully in the portal | M–L |
| M7 | Website editing | Pages, home sections, packages, offers, FAQ, testimonials, media, settings, preview and publish. **Started early:** gallery photos, trip videos, traveler stories, announcement posters, the FAQ, contact details, Umrah departures with their levels, tours, and the page texts (About, why us, how it works, the legal pages) are already edited in the portal; hero slides and the texts of the service pages are what is left | The CEO updates the site without a developer | M |
| M8 | Launch | Security review, speed and accessibility checks on real phones, backups and monitoring, production deploy, staff training and a short guide, Google Business Profile | Live on the domain, staff trained, first week monitored | M |

Content is loaded by a seed script in M2–M3, so the website does not wait for the editing screens in M7.

**Status:** M1 is built and waits for the owner's review. **M2 has started:** the data model (32 tables with their integrity rules), `packages/shared`, the development database, the seed script (reference data, plus sample data in development) and a readiness check are done and tested. **Staff sign-in is built in the API** (Nest's own authentication package, chosen after a short test: password, lock-out, sessions in httpOnly cookies, 33 new tests). **The Staff Portal sign-in screens are built too** (email and password only, sign out, every screen gated; tested end to end in a browser in four languages; the authenticator step was removed as unnecessary for a small team). **Accounts are done too:** two account types (CEO and staff, with per-person access areas) and emailed invitation links where each person chooses their own password, made from Settings; `npm run staff -- create/set-role/reset-password/deactivate/list` makes the first CEO on a real server. **File storage for website pictures is built** (local folder in development, S3-compatible in production; every upload is checked, stripped of hidden data and resized), together with the first Website editing screens (see M7). Still to do in M2: the private storage for customers' documents (comes with the requests, M4), and replacing the sample content with the owner's real content as it arrives.

### Phase 2 (after launch)

Online payments (Chapa); customer accounts with an SMS code (My trips, downloads); Telegram alerts for staff; reports dashboard; interest-free installment plans for Umrah and Hajj; full Hajj booking once the process is confirmed.

### Phase 3

Travel guides and news; live flight search (if a GDS or airline API is contracted); referrals and loyalty; review collection; installable website (PWA).

## What we need from the owner

- **Brand:** vector logo; the designer's font names; real photos (office, team, groups, destinations) with permission to use them.
- **Business details:** official phone numbers and which are public, email, domain(s), social links, license number, founding year, office hours, map pin.
- **Services:** Umrah packages (hotels, inclusions, itinerary, departures, seats; internal prices per room type, child and infant prices, deposit, how long a price stays valid); the Hajj process and license; visa list with internal prices, documents and processing times; tour packages; whether hotels and transport cover Ethiopia, Saudi Arabia and Dubai; service fees.
- **Money:** bank accounts and mobile-money numbers; refund and cancellation policy; whether all prices are in birr.
- **Text:** about, mission and vision confirmed in English and Afaan Oromoo; FAQ answers; terms; a native reviewer for each language (Afaan Oromoo, Amharic, Arabic, Somali, Tigrinya).
- **Accounts:** domain access, SMS provider and sender name approval, email domain, Telegram and WhatsApp numbers, and (phase 2) Chapa merchant registration.
- **People:** staff list and their roles.

## Risks

| Risk | Effect | Mitigation |
| --- | --- | --- |
| Content and photos arrive late | The website is blocked | Start collecting now; launch with fewer complete pages rather than placeholders |
| No prices on the website (D1) | Some visitors leave without asking | Fast reply promise with a timer in the portal, Call / Chat / Request on every page, lost reasons tracked so the owner can review the decision with real numbers |
| Requests arrive faster than staff can price them | Slow replies, lost customers | Internal price lists pre-fill quotes; CEO alert after 30 minutes; reports on reply time |
| The Hajj process is unclear | Wrong promises to customers | Information and pre-registration only until confirmed (D9) |
| Payment gateway approval takes weeks | No online payment | Transfer + receipt at launch (D3); apply to Chapa early |
| SMS sender name approval is slow | No SMS updates | Apply early; use email and staff calls meanwhile |
| Staff keep using paper or Telegram | Data split in two places | Walk-in booking in the portal, training, simple screens, start with one service |
| Scope creep (live flights, accounting) | Delays | Not-in-scope list; phase 2 and 3 backlog |
| Passport data leak | Legal and trust damage | Private storage, roles, short-lived links, audit log, retention |
| Six languages to translate and review | Late or confusing pages | AI-assisted drafts, one native reviewer per language, start translating as soon as English text is approved; English fallback with a note |
| SMS in Ethiopic or Arabic costs more | Higher monthly bill | Short templates with a tracking link |
| Hosting bills in USD | Payment problems | Few subscriptions: one VPS and a free CDN tier |

## How we agree and proceed

1. You review this plan and answer decisions D1–D10 and the owner questions in the [README](README.md).
2. I update the plan with the answers and record the final decisions.
3. M1 produces designed mockups for the owner's sign-off before any feature is built.
4. Every milestone ends with a demo on staging and the owner's approval.
