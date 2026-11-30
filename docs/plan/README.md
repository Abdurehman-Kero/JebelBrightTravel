# Jebel Bright Travel Agency: system plan

Status: **plan agreed** (2026-11-24). **M1 built, waiting for the owner's review:** the design system, six-language routing (with Arabic right-to-left), the owner's logo, the whole public site on sample content marked "Sample" (home, Umrah, Hajj, flights, visas, hotels and transport, tours, About, FAQ, contact, request, tracking preview, legal placeholders) and a clickable [Staff Portal preview](04-staff-portal.md#design-preview-milestone-m1) on sample data (`staff/`: Today, Inbox, Bookings, the booking screen, four languages). The translations are AI drafts until native speakers review them. **M2 (data foundation) has started:** the PostgreSQL data model, the shared package, the seed and the tests are done; sign-in, file storage and real content are next (see the [roadmap](06-roadmap.md)). The owner's facts are collected in parallel.

## What we are building

Jebel Bright Travel Agency (Addis Ababa) focuses on Umrah and Hajj. It also sells flight tickets, visas, local tours, hotels and transport, with 24/7 support and a halal-first promise. The system has three parts that share one brand and one database:

| Part | Used by | What it does |
| --- | --- | --- |
| **Website** (`jebelbrighttravel.com`) | Customers, mostly on phones | Learn about the services and packages, send a request, get the price from staff, pay, send documents, and follow the booking until the trip. Six languages; no prices shown. |
| **Staff Portal** (`staff.jebelbrighttravel.com`) | Agency staff | Answer every request with a price, then handle the booking from first contact to return: travelers, documents, visas, tickets, payments, pilgrim groups. Edit everything the website shows. Four interface languages. |
| **API + database** | Both of the above | One source of truth: business rules, notifications, files |

## Plan documents

| # | Document | Answers |
| --- | --- | --- |
| 1 | [Business and services](01-business.md) | What the agency sells, to whom, and how each service is sold |
| 2 | [Brand and UX](02-brand-and-ux.md) | Colors, fonts, logo use, which supplied files to use, UX rules |
| 3 | [Website](03-website.md) | Pages, request flows, tracking, languages |
| 4 | [Staff Portal](04-staff-portal.md) | Modules, screens, the two roles (CEO and staff), daily workflows |
| 5 | [Architecture](05-architecture.md) | Apps, data model, integrations, security, speed budgets |
| 6 | [Roadmap](06-roadmap.md) | Milestones, what we need from the owner, risks |
| 7 | [Questions and answers](07-questions.md) | Every question with the agreed answer |

The owner's brand files (selected) are in [docs/brand/](../brand/).

## Decisions

| ID | Decision | Status |
| --- | --- | --- |
| D1 | **No prices on the website.** Packages and services are shown with their details; customers send a request and staff contact them with the price. Staff keep internal price lists to answer fast. | Agreed (changed from the first proposal) |
| D2 | Customers send requests **without an account**; phone number + reference to follow the booking. | Agreed |
| D3 | Payment after the price is accepted: **bank or mobile-money transfer with receipt upload, checked by staff**, or cash at the office. Online payment (Chapa) in phase 2. | Agreed |
| D4 | Website languages: **English (default), Afaan Oromoo, Amharic, Arabic (right-to-left), Somali, Tigrinya**, everything customers see translated, language in the URL, switched with a **small pill in the bottom-left corner**. | Agreed |
| D5 | The Staff Portal is a **separate app on its own subdomain**, with its interface in **English, Afaan Oromoo, Amharic and Arabic**. | Agreed |
| D6 | **PostgreSQL + Prisma**; passports and receipts in **private** file storage. | Agreed |
| D7 | **SMS** for customer updates; Telegram and WhatsApp as plain chat links; a Telegram bot for staff alerts in phase 2. | Agreed |
| D8 | Brand: navy `#1F2F63` primary, sky blue `#16AADA` accent, white base, Poppins, main logo on white. | Agreed |
| D9 | Hajj starts as **information + pre-registration**, until the agency's Hajj process is confirmed. | Agreed |
| D10 | No live airline seat search at launch; staff send fares. | Agreed |
| D11 | Order: designed mockups for the owner first, then data, website, requests, Staff Portal, operations, editing, launch. | Agreed |
| D12 | **Two account types only:** the CEO (everything, adds people and chooses what each can open) and staff (the daily work, plus the areas the CEO switches on: customers and Umrah & Hajj by default; payments, website and reports on request). New people choose their own password through a link emailed to them. No authenticator app or codes: sign-in is email and password. Visas and tickets are views of the bookings, not separate screens. | Agreed |

## Information still needed from the owner

The answers on *how* things work are agreed; these are the *facts* only the owner has. Details in [07-questions.md](07-questions.md) and the [roadmap checklist](06-roadmap.md#what-we-need-from-the-owner).

1. Native reviewers' names for Afaan Oromoo, Amharic, Arabic, Somali and Tigrinya.
2. Umrah packages: levels, length, hotels, inclusions, itineraries, departure dates and seats, plus the internal price lists and deposit (for staff only).
3. The Hajj process and license.
4. Visa list with documents, processing times and internal prices.
5. Bank and mobile-money accounts customers pay into.
6. Map pin, office hours, social links, license number, founding year; domain access.
7. The logo as a vector file (SVG, AI, EPS or PDF), the designer's font, and real photos.
8. Staff names, roles and emails; any customer lists to import.
