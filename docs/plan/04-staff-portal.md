# 4. Staff Portal

A separate app at `staff.jebelbrighttravel.com` (decision D5). It runs the agency's daily work and controls everything the website shows.

**Languages:** the interface is available in **English, Afaan Oromoo, Amharic and Arabic** (Arabic right-to-left). Each staff member picks their language from the language pill at the bottom of the sidebar (same style as the website), and the choice is saved in their profile. Customer data stays as entered; messages to customers go out in the customer's own language.

## Design preview (milestone M1)

`staff/` (Next.js 16, `npm run dev -w staff`, http://localhost:3100) is a clickable preview of the screens below on **sample data**. Nothing is saved (a reload brings back the sample), there is no sign-in and no database, and it must not be deployed or given real customers, prices or credentials before M2. It exists so the owner and staff can try the flow before the real system is built.

**What works:** the frame (sidebar, top bar, phone bottom bar and Menu, language switch: English, Afaan Oromoo, Amharic, Arabic); **Today**; **Inbox**; the **Bookings list** (saved views, search and service filter kept in the address); and the whole **Booking detail** flow: send the price (pre-filled from the price list, a reason required when it differs, valid 1 to 3 days), mark accepted, record the deposit, collect documents, visa, tickets, ready; notes and calls; verify or reject each document (with undo); mark as lost (reason required). The other modules open a page that says what they will do and in which milestone.

**Decisions made while building it** (change them here first):

- The "next step" button never skips a form: the price needs the send-price form, the deposit needs a recorded payment. The booking rules are one pure reducer (`staff/src/data/reducer.ts`, with tests) that the API can reuse.
- Every status has an icon and a word, never colour alone. A request waiting for a price turns amber at 20 minutes and red at 30.
- Money is internal and written in birr ("185,000 ETB", numbers left-to-right inside Arabic); booking references are `JB-YY-NNNNNN`.
- Phones first: a bottom bar (Today, Inbox, Bookings, More) and tables that become cards below 768 px; every control is at least 44 px tall.
- History lines never need a gendered verb: "... ({name})" at the end, passive voice in Arabic and Amharic. Buttons use the polite form in Amharic.
- Dates and numbers come from fixed tables (`staff/src/i18n/format.ts`), not from `Intl`: Node and browsers carry different language data (Afaan Oromoo dates differ), and React refuses to hydrate a page whose server and browser text differ.
- The staff translations are AI drafts until native speakers review them (the same rule as the website). Words for booking steps match the website's tracking page.

## Navigation

```
Today          what needs action now
Inbox          requests waiting for a price, messages, call-backs, Hajj pre-registrations
Bookings       all requests and bookings (filter by service)
Umrah & Hajj   packages, departures, internal prices, groups, rooming, manifests
Visas          applications by status
Tickets        flight requests and issued tickets
Customers      people, travelers, passports, history
Payments       to verify, received, refunds
Website        pages, packages, offers, FAQ, testimonials, media, contacts
Reports
Settings       staff and roles, price lists, bank accounts, message templates, checklists
(bottom)       ( ◍ EN ▾ ) language pill · profile
```

Top bar: search everything (name, phone, reference, passport), **New booking**, notifications.

## Screens

### Today

```
┌────────────────┬────────────────┬────────────────┐
│ Need a price 5 │ Payments to    │ Missing docs   │
│ oldest: 12 min │ verify 3       │ 7 travelers    │
├────────────────┼────────────────┼────────────────┤
│ Departures in  │ Prices expiring│ Visas waiting  │
│ 14 days: 2     │ today: 1       │ for decision 4 │
└────────────────┴────────────────┴────────────────┘
My tasks (assigned to me, oldest first)
Recent activity
```

Every card opens the matching filtered list. "Need a price" turns amber after 20 minutes and red after 30.

### Bookings list

A table with saved views ("My requests", "Need a price", "Waiting for payment", "Umrah 12 Jan"), filters (service, stage, payment status, departure, assignee, dates), search, and bulk actions (assign, export). Requests can also be shown as a board by stage.

### Booking detail (the most used screen)

```
JB-26-483920 · Umrah 15 days · 12 Jan 2027      [Confirmed] [Partly paid]
Requester: name · phone · language · source       Assigned: staff  [Next step ▸]
┌ Travelers (3) ────────────────────────┐ ┌ Price and money ──────┐
│ Name       Passport  Docs  Visa Ticket │ │ Quote    000,000 ETB  │
│ Traveler 1 ✓ 2029    ✓     ✓    –      │ │ Paid     000,000      │
│ Traveler 2 ✓ 2028    ! 1   –    –      │ │ Balance  000,000      │
│ Traveler 3 missing   –     –    –      │ │ Due by   20 Dec 2026  │
└────────────────────────────────────────┘ │ [Send price] [Record] │
┌ History ────────────────────────────────┐ └───────────────────────┘
│ stage changes, notes, calls, messages,  │ ┌ Documents ────────────┐
│ files, payments                         │ │ previews, verify ✓ ✗  │
│ [Add note]  [Log a call]  [Message]     │ └───────────────────────┘
└─────────────────────────────────────────┘
```

Actions: **send the price** (pre-filled from the internal price list; staff can adjust, with a reason, and set how long it is valid), log a call, mark the price accepted (when the customer agreed by phone), change stage, assign, edit travelers, ask for missing documents (sends an SMS), record or verify a payment, add visa, ticket and voucher records, upload files, mark as lost (reason required, for example "price too high" or "no answer"), cancel or refund (reason required), print receipt, invoice or voucher.

### Other modules

- **Inbox:** requests waiting for a price (oldest first, with the timer), contact messages, call-backs and Hajj pre-registrations; turn any of them into a booking in one click.
- **Umrah & Hajj:** packages (texts, inclusions, hotels, itinerary, photos); departures (dates, capacity, seats sold and held, flight details, group leader); **internal prices** per departure and room type; groups and **rooming** (put travelers into rooms by gender and family); **manifest export** to Excel or PDF (names, passports, dates of birth, visa and ticket numbers); a readiness checklist per traveler.
- **Visas:** queue by status (preparing → submitted → approved / rejected); documents side by side; upload the visa file; notify the customer.
- **Tickets:** flight requests to price; issued tickets (airline, PNR, ticket number, segments, fare, file).
- **Customers:** profile, phones, language, saved travelers (family), passports with **expiry warnings**, all bookings, notes; merge duplicates.
- **Payments:** a "to verify" queue that shows the receipt beside the expected amount; verify or reject with a reason (customer notified); cash receipts; refunds; daily cash and bank summary.
- **Website:** edit everything the site shows (including the **Gallery**: upload photos, category and album, caption per language, favourites, order, publish), in all six customer languages, preview, then publish (the site updates within seconds): pages and home sections, packages and departures (shared with Umrah & Hajj, without prices), visas, offers (start and end dates, terms), FAQ, testimonials (with consent), media library (alt text required), contacts and social links, bank accounts shown to customers at the payment step.
- **Reports:** requests and bookings by service and month, revenue, outstanding balances, request-to-booking conversion, **lost requests by reason**, average time to send a price, departure load, visa outcomes, staff workload; export to Excel.
- **Settings:** staff accounts and roles; **price lists** (per visa type and service, default service fees, quote validity); document checklists per service and visa; message templates in six languages; seat hold rules; company details used on PDFs.
- **History (audit log):** who changed what and when, for every booking, price, payment and setting.

## Key workflows

1. **Umrah request to departure.** Request arrives (customer gets "we will call you with the price") → appears in "Need a price" with a timer → sales agent calls and sends the price from the internal price list (seats held until the price expires) → customer accepts on the tracking page or by phone → pays the deposit and uploads the receipt → finance verifies → booking confirmed (SMS) → coordinator collects documents (SMS reminders for missing ones) → visa officer submits and records the visas → ticketing records the tickets → balance paid → coordinator assigns rooms and exports the manifest → departure reminders → after the return: completed, feedback SMS.
2. **Flight request to ticket.** Request arrives → ticketing checks fares outside the system → sends the price (fare + fee, valid until) → customer accepts and pays → payment verified → ticket issued and recorded with the e-ticket file → SMS "ticket ready".
3. **Visa application.** Application arrives with documents → visa officer checks the documents (asks for fixes if needed) and sends the price → customer accepts and pays → officer submits on the external visa portal → records the decision → uploads the visa → customer notified.
4. **Walk-in or phone customer.** Staff click **New booking**, find or create the customer by phone, go through the same steps as the website, give the price, record a cash payment and print the receipt.
5. **Publishing an offer.** The content editor creates the offer with dates and terms, previews, publishes → it appears on the site within seconds → it disappears automatically when it ends.
6. **Publishing an announcement poster.** The content editor uploads the graphic, writes its title in each language, picks the service, sets the start and end dates → it joins the sliding strip on the home page within seconds → it leaves the strip automatically when it ends.

## Roles and permissions

In a small team one person can hold several roles. Permissions are checked per action; roles are presets.

| Area | Admin | Manager | Sales | Ticketing | Visa | Umrah/Hajj coord. | Finance | Content |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Bookings: view | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – |
| Bookings: create and edit | ✓ | ✓ | ✓ | own service | own service | ✓ | – | – |
| Send prices (quotes) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | – |
| Edit internal price lists | ✓ | ✓ | – | – | – | packages | view | – |
| Passport and document files | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | – |
| Record a payment | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – |
| Verify payments, refunds | ✓ | ✓ | – | – | – | – | ✓ | – |
| Departures, groups, manifests | ✓ | ✓ | view | view | view | ✓ | – | – |
| Website content | ✓ | ✓ | – | – | – | packages | – | ✓ |
| Reports | ✓ | ✓ | own | own | own | own | ✓ | – |
| Staff, roles, settings | ✓ | – | – | – | – | – | – | – |

Separation of duties: whoever records a payment cannot also verify it (Admin can, and it is logged). Refunds and cancellations are approved by the manager or owner only.

## Statuses

Kept as separate fields so each stays simple:

| Field | Values |
| --- | --- |
| **Stage** | Request: New → Price sent → Accepted, or Lost (with a reason). Booking: Pending payment → Confirmed → In progress → Ready to travel → Traveling → Completed. Any time: Cancelled (with a reason) |
| **Payment status** | Unpaid → Partly paid → Paid; Refund pending → Refunded |
| **Payment record** | Submitted → Verified or Rejected |
| **Traveler checklist** | Documents (missing / received / verified), Visa (not needed / preparing / submitted / approved / rejected), Ticket (not needed / pending / issued), Room (assigned or not) |

Customers see simpler labels mapped from these: Received, Price sent, Confirmed, Preparing documents, Ready to travel, Completed.

## Staff notifications

In the portal (bell icon): new request (the reply timer starts), request waiting more than 30 minutes (also to the manager), receipt uploaded, document uploaded, price accepted, booking assigned to me, departure within 7 days with missing items. Phase 2: the same alerts in a staff Telegram group.
