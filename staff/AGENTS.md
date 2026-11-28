<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Staff Portal

The agency's internal app (decision D5): a separate Next.js app from the public website, run on port 3100. The plan is in `docs/plan/04-staff-portal.md`; the architecture in `docs/plan/05-architecture.md`. Run commands from the repo root (`npm run dev -w staff`).

## Status: design preview (milestone M1)

Everything here runs on **sample data** (`src/data/sample.ts`) with **no login, no database and no API**. Changes made in the screens (sending a price, recording a payment, notes, document checks) live only in the browser tab and are lost on reload; a banner says so on every page.

- **Never put real customer data, real prices or real credentials in this app until M2 (login, roles, database) exists.** Do not deploy it publicly.
- Server Actions can be called by anyone with a POST request: the language switch (`src/app/actions.ts`) only sets a harmless preference. Every future action that reads or changes data must check the signed-in user and their permission first.
- Sample names and phone numbers are invented; phone numbers use the fake range `+251 91 000 xxxx`.

## Rules (the speed rules of the public site do not apply here, the rest do)

1. **Rendering:** the portal is dynamic (it reads the language cookie). Server Components by default; `"use client"` only where a screen needs state (the booking workspace) or the current path (nav links).
2. **Languages:** English, Afaan Oromoo, Amharic and Arabic (right-to-left). No hard-coded text: every word comes from `src/i18n/dictionaries/` (the `Dictionary` type makes a missing key a build error, and `i18n.test.ts` checks that every language has the same placeholders). Use logical spacing (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`); flip direction icons with `rtl:-scale-x-100`; wrap numbers, phone numbers and references in `dir="ltr"` (in strings that cannot hold markup use `isolate()` from `src/i18n/format.ts`), and give text that staff or customers type `dir="auto"`. **Dates and numbers come from `src/i18n/format.ts` (fixed tables), never from `Intl`:** Node and browsers carry different language data (Afaan Oromoo dates differ), and a page whose server text and browser text differ fails to hydrate. Non-English text is an AI draft until a native speaker reviews it. The language is saved in a cookie now and in the staff member's profile once accounts exist.
3. **Brand:** the owner's original logo only (`src/assets/brand/logo-reverse.png`, on navy). Tokens are in `globals.css` (a copy of the website's, plus `danger`); never use sky for text on white or white text on sky.
4. **Status is never colour alone:** every status chip has an icon and a word. Late items use amber after 20 minutes and red after 30, with the word "Late".
5. **Prices are internal:** they appear only in this app (decision D1 forbids them on the website). Money is shown with the currency, for example `185,000 ETB`, in a `dir="ltr"` span.
6. **Accessibility:** skip link, landmarks, visible focus, `aria-current` on the current page, labels on every field, errors announced with `role="alert"`, 44 px touch targets on phones.
7. **Phones first:** staff also work from phones. Navigation is a bottom bar on phones and a sidebar from `lg`; tables become cards below `md`.
8. Keep files small (under about 250 lines). Before handoff run `npm run validate` and `npm run build` from the repo root, and look at the screens at about 390 px and desktop width in English, Arabic and Amharic.
9. Never commit `.env` files or secrets. Commit or push only when asked.
