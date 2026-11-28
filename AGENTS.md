# Jebel Bright Travel

Travel-agency website. `frontend/` is the public site (Next.js 16, React 19, Tailwind 4). `backend/` is the API (NestJS 12, ESM). `staff/` is the Staff Portal, for now a design preview on sample data (Next.js 16, port 3100; internal, so the speed rules below are for the public site, but its own rules in `staff/AGENTS.md` apply). `packages/shared` (`@jebel/shared`) is the one definition of stages, roles, services, money, phone numbers and booking references, built to `dist` (after changing it run `npm run build:shared`; `npm run dev` rebuilds it by itself). The API has its database (PostgreSQL + Prisma 7, `backend/prisma/`): start it with `npm run db:up`. npm workspaces: run commands from the repo root.

Both frameworks are newer than most training data. Read `node_modules/next/dist/docs/` before writing Next.js code and https://docs.nestjs.com/llms.txt before writing Nest code. Details per app: `frontend/AGENTS.md`, `backend/AGENTS.md`, `staff/AGENTS.md`. The system plan (business, brand, website, Staff Portal, architecture, roadmap) is in `docs/plan/`; the owner's brand files are in `docs/brand/`. Foundation decisions: `docs/foundation.md`.

## Priority: speed

The public site must feel as fast as a static page, including while scrolling. This is the main thing the previous platform (addisB2B) got wrong, so these are rules, not suggestions.

1. **Static first.** Public pages prerender into the static shell. API data goes through `'use cache'` with `cacheLife()` and `cacheTag()`; the API calls `POST /api/revalidate` with those tags when content changes. Never read `cookies()`, `headers()` or `searchParams` in a layout or page shared by public routes; if a part of a page truly needs them, isolate it in its own `<Suspense>`.
2. **Server Components by default.** `"use client"` only on a small interactive leaf (a form, a date picker, a gallery), never on a page or layout. Prefer HTML/CSS over JS: `<details>` for menus and accordions, CSS `position: sticky`, CSS animations.
3. **No scroll-time work.** No scroll or resize listeners, scroll-jacking, parallax in JS, `backdrop-filter`, large `blur()`, `background-attachment: fixed`, or big shadows on large scrolling areas. No runtime DOM scanning (MutationObserver) for translation or anything else.
4. **Long pages:** put the `cv-auto` class (see `globals.css`) on every section below the first screen.
5. **Images:** `next/image` only (a raw `<img>` fails lint). Always give size (`width`/`height`, or `fill` in a sized box) and `sizes`; `priority` only on the one image that is the largest thing on the first screen. Source photos at most about 2000 px wide; never commit multi-MB originals.
6. **CSS:** Tailwind utilities plus the tokens in `globals.css`. No UI kit (Bootstrap, MUI), no icon fonts (use inline SVG), no extra global stylesheets.
7. **Fonts:** `next/font` only. Poppins (Latin), Noto Sans Ethiopic (Amharic, Tigrinya) and Noto Kufi Arabic; each page downloads only its own script's font. The script font goes first via `body:lang(...)` in `globals.css` (Poppins' Arial fallback contains Arabic letters). Never put a class like `font-sans` on `<body>` (it would override those rules), and never list our web font names in `--font-system`.
11. **Languages:** six languages (en default, om, am, ar, so, ti), language in the URL. No hard-coded text: every word comes from `frontend/src/i18n/dictionaries/` (the `Dictionary` type makes a missing key a build error). Use logical spacing (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`) so Arabic mirrors; flip direction icons with `rtl:-scale-x-100`. Non-English dictionaries are AI drafts until a native speaker reviews them.
13. **Brand assets:** use the owner's original artwork, never a redrawn copy: `frontend/src/assets/brand/logo.png` (light) and `logo-reverse.png` (navy), imported statically into `next/image`. Letterhead shapes come only from `components/brand/Letterhead.tsx` (`LetterheadTop` for page and section tops and card headers, `LetterheadBottom` to close a page or a framed section such as the trip videos; use them on a few chosen places, not on every section). Two-tone headings use `*accent*` markers in the dictionaries.
12. **No prices on the website** (decision D1): never render a price on a public page or return one from a public API.
8. **Third-party scripts** (analytics, chat, maps): `next/script` with `strategy="lazyOnload"`, or load on user interaction. Each one needs a reason. YouTube embeds (trip videos, traveler stories) are created only when the visitor taps, or, for the featured trip video, when it is scrolled into view with reduce-motion and data saver off; never load the YouTube iframe_api script (the player is controlled with postMessage).
9. **Dependencies:** check the client bundle before and after adding one. Anything over about 10 KB gzipped needs justification.
10. **API:** responses are `no-store` by default; mark public GETs with `@PublicCache`.

Measure instead of guessing. Home page on 2026-11-24 with the photo hero (production build, gzipped): HTML 40 KB, CSS 12.6 KB, JS 193 KB (179 KB of it is the React + Next runtime), first hero photo (AVIF) 24–36 KB on phones and 92 KB on a 1440 px desktop, logo 9.5 KB, fonts about 24 KB; about 300 KB for the first view on a phone. The other hero photos load one at a time after the page is idle. A new page should add as little JS as possible.

## Working rules

- Before handoff run `npm run validate` (lint, typecheck, tests) and `npm run build`; for API changes also `npm run test:e2e -w backend`.
- Check visible changes in a real browser at phone width (about 390 px) and desktop, in English, Arabic (right-to-left) and Amharic (Ethiopic).
- If styles look stale after editing `globals.css`, stop the servers, delete `frontend/.next` and rebuild (Turbopack's file cache once served an old stylesheet).
- Keep files small and focused (components under about 250 lines).
- Never commit `.env` files or secrets; add new variables to the matching `.env.example`.
- Commit or push only when asked.
