# 7. Questions and agreed answers

Status: answered on 2026-11-24. Every recommended answer was accepted except where marked **Changed**. Answers marked **Adjusted** follow from the "no prices on the website" decision (D1) and were accepted too. Remaining details are decided by best practice during implementation and can be revised later.
"Facts needed" lists what the owner still has to send for that answer to be used.

## A. Decisions

| ID | Agreed answer |
| --- | --- |
| D1 | **Changed:** no prices on the website; customers send a request and staff contact them with the price. Staff use internal price lists. |
| D2 | No customer account; phone number + reference. Accounts with an SMS code in phase 2. |
| D3 | Payment after the price is accepted: transfer with receipt upload checked by staff, or cash; online payment in phase 2. |
| D4 | English default + Afaan Oromoo, Amharic, Arabic, Somali, Tigrinya; everything customers see translated. |
| D5 | Staff Portal as a separate app on `staff.` + the domain. |
| D6 | PostgreSQL + Prisma; documents in private storage. |
| D7 | SMS updates; Telegram/WhatsApp links; staff Telegram bot in phase 2. |
| D8 | Navy `#1F2F63`, sky `#16AADA`, white, Poppins, white-background logo as main. |
| D9 | Hajj: information + pre-registration until Q15 is answered. |
| D10 | No live flight search at launch; staff send fares. |
| D11 | Mockups first for owner approval, then data, website, requests, Staff Portal, operations, editing, launch. |
| D12 | Two account types: CEO (everything) and staff (daily work plus the areas the CEO switches on per person); new people get an emailed link to choose their own password; no authenticator app or codes. |

## B. Owner questions

### Languages and customers

- **Q1.** All six languages complete at launch for everything customers see; later additions may show English briefly, with a note.
- **Q2.** One native reviewer per language, reviewing AI-assisted drafts. *Facts needed: the reviewers' names.*
- **Q3.** Gregorian dates; Ethiopian date added on Afaan Oromoo, Amharic and Tigrinya pages for departures; Hijri month on Umrah and Hajj departures.
- **Q4.** Digits 0–9 in every language, Arabic included.
- **Q5. Changed:** the Staff Portal interface is in English, Afaan Oromoo, Amharic and Arabic (right-to-left); each staff member chooses their language. Messages to customers go out in the customer's language.
- **Q6. Changed:** a small language pill (globe, language code, arrow) fixed in the bottom-left corner of every page, opening upward into a menu of the six languages in their own script; same corner in every language; above the sticky action bar on phones. The Staff Portal uses the same pill at the bottom of the sidebar.
- **Q7.** SMS and emails in the customer's language; receipts, invoices and vouchers in the customer's language plus English.
- **Q8.** Design for Addis Ababa, the regions and diaspora booking for family (requests for someone else, international phone numbers).

### Umrah

- **Q9. Changed:** no prices on the platform. Packages show levels, length, hotels, inclusions, itinerary, departures and seats; the price comes from staff. *Facts needed: the current package sheet.*
- **Q10.** Next 3–6 months of departures with seat counts; "few seats" under 5, "full" at 0. *Facts needed: dates and seats.*
- **Q11. Adjusted:** internal prices per person for quad, triple and double (single on request), child (2–11) and infant (under 2), in birr. They pre-fill the quote; never shown on the site. *Facts needed: the price list.*
- **Q12. Adjusted:** the quote includes a fixed deposit per person and a balance due 30 days before departure; seats are held while the price is valid (48 hours). *Facts needed: the amounts.*
- **Q13.** Starting document list: passport valid 6+ months after return, photo on a white background, meningitis (ACWY) certificate; confirmed against current Saudi rules.
- **Q14.** Ramadan Umrah as its own package (Ramadan 1448 starts around 8 February 2027).

### Hajj

- **Q15.** Information + pre-registration until the owner explains the process. *Facts needed: the Hajj process and license.*
- **Q16.** Pre-registration only, no online payment, for now.

### Visas

- **Q17.** Umrah visa and Dubai visit visa (30 and 60 days) at launch; others when handled regularly.
- **Q18. Adjusted:** the website shows documents and processing time; staff send one all-in price after the application arrives. *Facts needed: documents, processing times, internal prices.*

### Flights

- **Q19.** Keep the current ticketing tool; staff record PNR, ticket number and e-ticket file.
- **Q20. Adjusted:** the customer receives one total price; the portal records fare and fee separately.
- **Q21.** Promise: "we call you with the price within 30 minutes, 8:00–20:00 every day; urgent: call us 24/7". The portal shows a reply timer. *Facts needed: the real hours.*

### Tours, hotels, transport

- **Q22.** Start with the 3–5 tours the agency really runs. *Facts needed: the tour list.*
- **Q23.** Hotels in Makkah, Madinah, Dubai and Addis Ababa; others on request.
- **Q24.** Airport transfers (Bole, Jeddah, Madinah) and car with driver in Addis Ababa; groups on request.

### Money

- **Q25.** 2–4 payment options, for example CBE, one interest-free account (Coopbank Alhuda, Hijra or ZamZam) and Telebirr, shown at the payment step. *Facts needed: account names and numbers.*
- **Q26. Adjusted:** all quotes in birr; staff update internal birr prices when supplier costs are in USD or SAR.
- **Q27.** Online payment through Chapa in phase 2; start merchant registration now (trade license, TIN).
- **Q28.** A short cancellation and refund rule per service, shown on every request and in every quote. *Facts needed: the owner's numbers.*
- **Q29.** Interest-free installments for Umrah and Hajj in phase 2.
- **Q30.** Staff record payments and upload receipts; people with the Payments area confirm them (decision D12): the CEO, and any staff member the CEO gives that area to, for example when they are away.

### Contacts and business details

- **Q31.** Website shows +251 91 228 9996 (main) and +251 98 877 0707 (second).
- **Q32.** Main number on Telegram (main chat) and WhatsApp (diaspora).
- **Q33.** Create info@jebelbrighttravel.com; Gmail forwards to it.
- **Q34.** jebelbrighttravel.com is the main domain; jebelbright.com redirects if owned; held in the owner's account.
- **Q35.** Map pin and real office hours; "24/7" means a phone always answered for travelers. *Facts needed: pin and hours.*
- **Q36.** Only active social accounts linked. *Facts needed: the links.*
- **Q37.** License number in the footer and on About; "Serving travelers since 2020" if correct. *Facts needed: license number, year.*
- **Q38.** Create or claim the Google Business Profile now.

### Brand and content

- **Q39.** Vector logo from the designer; otherwise we trace it and the owner approves.
- **Q40.** Poppins + Noto Sans Ethiopic + an Arabic font chosen in M1.
- **Q41.** A one-day photo session plus trip photos with permission; licensed Makkah and Madinah photos meanwhile.
- **Q42.** English about, mission and vision as in [01-business.md](01-business.md), corrected by the owner.
- **Q43.** Show the CEO quote and leaders' names and photos.
- **Q44.** Publish only real offers with dates and conditions (offers describe the deal, not a price).
- **Q45.** 5–10 short testimonials with written permission.
- **Q46.** Staff list the 15 most common phone questions; we write the FAQ answers.
- **Q47.** We draft terms, privacy and refund pages; a lawyer checks them.

### Staff and operations

- **Q48.** Two kinds of account: the CEO and staff, with the CEO choosing what each staff member can open (decision D12). *Facts needed: who is the CEO (one or more people), the names and emails of the staff, and which areas each should have. Also the email service to send invitations through (any SMTP server; a Gmail address with an app password works).*
- **Q49.** Import existing customer lists once before launch.
- **Q50.** Refunds and cancellations are approved with the Payments area (the CEO, or whom the CEO chose).
- **Q51.** Passport scans deleted 6 months after return; records kept as the law requires.
- **Q52.** Phase 2: read-only phone view for group leaders.

### Accounts, hosting and timeline

- **Q53.** One VPS + free Cloudflare + storage + domain email + pay-as-you-go SMS, roughly USD 30–80 per month plus SMS (estimate).
- **Q54.** Open an Ethiopian SMS provider account now and request the sender name "JebelBright".
- **Q55.** All accounts under an owner-controlled business email; developer added as a team member.
- **Q56.** Two steps: public website with requests by mid-January 2027 (before Ramadan); full Staff Portal operations in February–March 2027 (before Hajj season, around mid-May 2027). This needs the package, visa, contact and photo facts by mid-December 2026.
