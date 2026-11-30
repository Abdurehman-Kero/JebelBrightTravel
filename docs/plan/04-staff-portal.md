# 4. Staff Portal

A separate app at `staff.jebelbrighttravel.com` (decision D5). It runs the agency's daily work and controls everything the website shows.

**Languages:** the interface is available in **English, Afaan Oromoo, Amharic and Arabic** (Arabic right-to-left). Each staff member picks their language from the language pill at the bottom of the sidebar (same style as the website), and the choice is saved in their profile. Customer data stays as entered; messages to customers go out in the customer's own language.

## Design preview (milestone M1)

`staff/` (Next.js 16, `npm run dev -w staff`, http://localhost:3100) now runs on the database: sign-in, Today, Inbox, Bookings and the booking page, New booking, Customers, Umrah & Hajj, Payments, Reports, Website and Settings (see `staff/AGENTS.md`). What is still missing is listed under "Not built yet" there (document files, the price list, adding travelers to a booking, refunds).

**What works (on the database):** the frame (sidebar, top bar, phone bottom bar and Menu, language switch: English, Afaan Oromoo, Amharic, Arabic); **Today** (six numbers, the person's own tasks, recent activity); **Inbox**; the **Bookings list** (saved views, search and service filter kept in the address, pages of 25); **New booking** (walk-in or phone); and the whole **Booking detail** flow: send the price (valid 1 to 3 days; a new price is a new version), mark accepted (optional deposit), record the deposit (**verified by someone else in Payments, which confirms the booking**), the checklist of documents, visas and tickets (per traveler or all at once), ready to travel, traveling, completed; notes and calls; "I will handle it"; mark as lost (a request) or cancel (a booked trip) with a reason. **Documents:** staff upload a customer's passport, photo, vaccination certificate or receipt (JPEG, PNG, WebP or PDF) to the booking, open it, check or refuse it with a reason; files are private and each opening is logged. **Price list:** on an Umrah or Hajj booking staff choose the departure and each traveler's type and room; the price form starts with the price-list price, and a different price needs a written reason. Not yet: customers uploading their own files from the website.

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
Work (everyone)
  Today          what needs action now
  Inbox          requests waiting for a price, messages, call-backs, Hajj pre-registrations
  Bookings       all requests and bookings; filter by service and by view (visas, tickets, documents, departing...)
  Customers      people, travelers, passports, history
  Umrah & Hajj   packages, departures, groups, rooming, manifests
Management (each item only for people who have that area: the CEO has all; staff get what the CEO switched on)
  Payments       to verify, received, refunds
  Website        gallery photos, trip videos, traveler stories, announcements, contact details (built); FAQ, hero, tours, page texts (next)
  Reports
  Settings       staff and access, price lists, bank accounts, message templates, checklists (CEO only, never handed out)
(bottom)         ( ◍ EN ▾ ) language pill · profile · change password · sign out
```

There is no separate Visas or Tickets screen: they are views of the bookings (`/bookings?view=visa`), so there are fewer places to learn. The visa and ticket records live inside each booking.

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

Actions: **send the price** (pre-filled from the internal price list; staff can adjust, with a reason, and set how long it is valid), log a call, mark the price accepted (when the customer agreed by phone), change stage, assign, edit travelers, ask for missing documents (sends an SMS), record a payment (someone with the Payments area verifies it), add visa, ticket and voucher records, upload files, mark as lost (reason required, for example "price too high" or "no answer"), cancel or refund (reason required), print receipt, invoice or voucher.

### Other modules

- **Contacting (built):** a request is answered by reaching the customer; staff use the Phone call, WhatsApp and Telegram links and tick "contacted" (who, how, when) so the CEO can check it was done. The request form asks how the visitor wants to be reached.
- **Inbox (built on the database):** requests waiting for a price (oldest first, with the timer), contact messages and Hajj pre-registrations; requests the website sends arrive here at once for the CEO and staff. Staff call or chat, take a request ("I will handle it"), record the price they sent (quote v1, stage `price_sent`) or mark it lost with a reason. Turning a request into the full booking waits for the Bookings screens (still sample data).
- **Umrah & Hajj (built on real data: the departures part):** the coming and past departures with seats, bookings, travelers and how many have documents checked, visa and ticket; a departure's page with the group leader and the flights (free text), the internal prices per room type, every booking and traveler with passport, documents, visa and ticket state, and the manifest as a file Excel opens. The seats themselves stay in Website > Umrah departures. Packages, rooming and the readiness checklist are still to come. Original text: packages (texts, inclusions, hotels, itinerary, photos); departures (dates, capacity, seats sold and held, flight details, group leader); **internal prices** per departure and room type (the prices themselves are set in Settings by the CEO; staff see them only to price a request); groups and **rooming** (put travelers into rooms by gender and family); **manifest export** to Excel or PDF (names, passports, dates of birth, visa and ticket numbers); a readiness checklist per traveler.
- **Visas and tickets** (inside each booking, and as views of the Bookings list): visa status (preparing → submitted → approved / rejected), documents side by side, the visa file; flight requests to price and issued tickets (airline, PNR, ticket number, segments, fare, file). No separate screens.
- **Customers:** profile, phones, language, saved travelers (family), passports with **expiry warnings**, all bookings, notes; merge duplicates. **Built (real data):** the list with search by name, phone or email, a customer's page with the travelers (a passport that is missing, expired or ends within six months is flagged), every booking with what was paid, and a profile staff correct (name, email, language, city, private notes; the phone number is the customer's identity and is not edited; every correction is audited by field name only). Merging duplicates is still to come.
- **Payments (an area, built on real data except the receipt picture and refunds):** record a payment (a cash receipt or a transfer), the "to verify" queue, verify or reject with a reason, a daily and monthly summary by method; nobody verifies a payment they recorded, and verifying works out the booking's payment status again from the verified payments and adds a step to its history. Original text: a "to verify" queue that shows the receipt beside the expected amount; verify or reject with a reason (customer notified); cash receipts; refunds; daily cash and bank summary.
- **Website (an area, on by default for staff):** edit everything the site shows, in all six customer languages (English required, the rest fall back to it), and the site updates within a second or two. **Built (real data, saved in the database, every change in the audit log):** *Gallery photos* (upload with automatic checking and resizing, tap the focus point, category, service, caption per language, favourite, order, show/hide, delete), *Trip videos* (paste a YouTube link, a TikTok link or any other link; the form says at once what will happen: it plays on the website, or it opens on its own website; only the video id and the address are kept, the cover of a YouTube or TikTok video is saved once on our server, a video without one has a "Get the cover from TikTok / YouTube" button, and for the others you add a cover picture), *Traveler stories* (name, quote and longer text per language, an optional video link of the same kinds, shown only after "the traveler agreed"), *Announcements* (poster picture, title per language, service, link, start and end dates, draft/shown/archived), *Questions and answers* (the FAQ: a topic, the question and the answer per language, order inside a topic, show/hide, delete; the 38 starting questions are already there; they feed the FAQ page, the service pages and the home page) and *Contact details* (phones with "on WhatsApp / on Telegram" switches, labelled emails, address lines, map link, opening times per language, social links, licence number; they feed the header, footer, Contact page and the chat buttons). *Umrah departures* (level, the day it leaves and returns, seats in all and seats taken, distance of the Makkah hotel, what is included, show/hide; the length in days and the seats left are worked out, the website says "Full" at none and "Only n seats left" under five, and a departure leaves the site by itself after its date), *Umrah levels* (Economy, Standard, Ramadan...: the name per language, order, show/hide; a level that has departures cannot be deleted) and *Tours in Ethiopia* (photo with a focus point, name and short text per language, length in days, order, show/hide, and the list of other places shown as tags under the trips; a tour needs a photo to be shown). Nothing here carries a price. *Page texts* (the home page's About, "why us" and "how it works", the About page, and the Terms, Privacy and Refund pages: each group opens like a drawer with every text in six languages and one Save; a legal page can be left empty and then says it is being prepared). **Next:** hero photos and slides, the texts of the service pages, bank accounts shown to customers at the payment step. Every picture is uploaded to our own storage; a link to another website is never accepted as a picture.
- **Reports (an area, built):** a period (presets or two dates; the last 90 days by default), requests, how many became bookings or were lost and why, conversion (bookings out of bookings plus lost requests), average time to send a price, the value of bookings won, money verified by method, what is still to collect, by service and by month, the coming departures' load and the open work per person, and the bookings of the period as an Excel file. Original text: requests and bookings by service and month, revenue, outstanding balances, request-to-booking conversion, **lost requests by reason**, average time to send a price, departure load, visa outcomes, staff workload; export to Excel.
- **Settings (CEO only):** **staff and access** (add people, choose what each can open, send a new link; built);  **price lists** (per visa type and service, default service fees, quote validity); document checklists per service and visa; message templates in six languages; seat hold rules; company details used on PDFs.
- **History (audit log):** who changed what and when, for every booking, price, payment and setting.

## Key workflows

1. **Umrah request to departure.** Request arrives (customer gets "we will call you with the price") → appears in "Need a price" with a timer → sales agent calls and sends the price from the internal price list (seats held until the price expires) → customer accepts on the tracking page or by phone → pays the deposit and uploads the receipt → finance verifies → booking confirmed (SMS) → coordinator collects documents (SMS reminders for missing ones) → visa officer submits and records the visas → ticketing records the tickets → balance paid → coordinator assigns rooms and exports the manifest → departure reminders → after the return: completed, feedback SMS.
2. **Flight request to ticket.** Request arrives → ticketing checks fares outside the system → sends the price (fare + fee, valid until) → customer accepts and pays → payment verified → ticket issued and recorded with the e-ticket file → SMS "ticket ready".
3. **Visa application.** Application arrives with documents → a staff member checks the documents (asks for fixes if needed) and sends the price → customer accepts and pays → they submit on the external visa portal → records the decision → uploads the visa → customer notified.
4. **Walk-in or phone customer.** Staff click **New booking**, find or create the customer by phone, go through the same steps as the website, give the price, record a cash payment and print the receipt.
5. **Publishing an offer.** The CEO creates the offer with dates and terms, previews, publishes → it appears on the site within seconds → it disappears automatically when it ends.
6. **Publishing an announcement poster.** The CEO or a staff member with the Website area uploads the graphic, writes its title in each language, picks the service, sets the start and end dates → it joins the sliding strip on the home page within seconds → it leaves the strip automatically when it ends.
7. **Adding gallery photos and videos.** Website > Gallery photos > Add a photo: choose the file (any phone photo; it is checked and made smaller on the server, and its location data is removed), tap the point that must stay visible, choose the category, write the English caption (other languages when ready), save → it is on the site at once. Website > Trip videos > Add a video: paste the link (YouTube, TikTok or any other site; the TikTok app's "Copy link" works), write the title → the cover of a YouTube or TikTok video is fetched once and kept on our server; for another site (or if TikTok gives none) choose a cover picture (a screenshot of the video) so the card looks right. A YouTube or TikTok video then plays on the website; any other link opens on its own site. Traveler stories take the same kinds of link.

## Roles and permissions

**Two kinds of account, and the CEO chooses what each staff member can open** (decision D12). A small Ethiopian agency does not need eight job roles: it needs the owner to see and do everything, and everyone else to do the daily work, with the owner deciding who also handles money, the website or reports.

| | CEO (`admin`) | Staff (`staff`) |
| --- | --- | --- |
| Today, Inbox, Bookings (view, create, edit, assign, notes, calls, prices, documents, **recording** a payment) | ✓ | always |
| Customers | ✓ | switch (on by default) |
| Umrah & Hajj: departures, groups, rooming, manifests | ✓ | switch (on by default) |
| Payments: **confirm** receipts, refunds | ✓ | switch (off by default) |
| Website content (gallery, videos, stories, announcements, questions and answers, contact details) | ✓ | switch (on by default) |
| Reports | ✓ | switch (off by default) |
| Settings: staff and access, price lists, company details | ✓ | never (make the person a CEO to share it) |
| Sign in | password | password |

- **The default is simple:** a new staff member gets the daily work, Customers, Umrah & Hajj and the Website content, and nothing about money or reports. (The Website area is on by default because keeping the site up to date, with photos, videos and posters, is daily work for a small team; the CEO can switch it off for anyone.) The CEO switches any of the five areas on or off per person, at any time, and it applies at once, even to someone who is signed in. The five switches are `staffAreas` in `packages/shared`; the defaults are `defaultStaffAreas`.
- **Hidden means not there:** a screen a person does not have is missing from the sidebar, the Menu and the Today cards, and its address answers "not found"; the API refuses the same calls (403 `admin_only` for the settings, `no_access` for a switched-off area). The list of what each area means, in four languages, is `accessText` in `packages/shared`: the same words appear on the screen where the CEO chooses, in the invitation email and on the invitation page.
- **Separation of duties** is one rule: staff record the payment and upload the receipt; people with the Payments area confirm it. A staff member without it sees "waiting for the payment to be confirmed" on the receipt.
- **More than one CEO is allowed** (an owner and a general manager, for example): the CEO adds another CEO the same way as any person, choosing the CEO type. The last active CEO cannot be turned into staff or deactivated.
- **No authenticator app, no codes: sign-in is email and password for everyone, the CEO included.** It was removed as unnecessary friction for a small team. What protects the accounts instead: each person chooses their own password (10 or more characters, common ones refused), five wrong passwords lock the account for 15 minutes, invitation links work once, sessions end after 12 hours (2 hours idle), every change of access is in the audit log, and the CEO can deactivate someone at once.

### Adding a person (Settings, CEO only)

1. The CEO opens **Settings** and chooses **Add a person**: full name, email, the type (staff or CEO), what a staff member can open, and the language of the email (English, Afaan Oromoo, Amharic, Arabic).
2. The system sends them an **email** with a link to choose their own password, and a description of their access (the role and each area, in their language). There is no password to invent or hand over: nobody else ever knows it. If email is not set up on the server (or the message does not arrive) the screen says so and shows the **link**, to pass on by hand (Telegram or WhatsApp work well). The link works **once**, for **7 days**; only a hash of it is stored.
3. The person opens the link (`/invite/<token>`, in the language of the email), sees who they are and what they can open, chooses a password (10 or more characters; the form names what is wrong) and is signed in at once.
4. In the list the CEO sees who is waiting for a password, active or deactivated, and can **change access**, **send a new link** (a lost email, an expired link, or a forgotten password: the old password and sessions stop working when the new one is chosen) or **deactivate** (signed out at once, never deleted, the name stays on the history).
5. There is no "forgot password" by email: the sign-in page says to ask the CEO for a new link.

The first CEO account is made with the command line (`npm run staff -- create --email ... --name ... --role admin`, a temporary password shown once); everyone else is added from Settings.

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

In the portal (bell icon): new request (the reply timer starts), request waiting more than 30 minutes (also to the CEO), receipt uploaded, document uploaded, price accepted, booking assigned to me, departure within 7 days with missing items. Phase 2: the same alerts in a staff Telegram group.
