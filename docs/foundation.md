# Foundation: what exists, why, and what is still open

Status: foundation only. There is no business logic, no database and no real design yet. The brand colors, fonts and content are placeholders, waiting for your details.

## What is in place

**Frontend** (`frontend/`): Next.js 16 with Cache Components and Partial Prefetching, React 19, Tailwind 4, strict TypeScript, ESLint.
- Root layout is only `<html>`/`<body>`. Public pages live in the `(site)` route group (header, footer, home). Later areas (admin, account) get their own route group and layout, so their code never loads on public pages.
- `globals.css` holds the design tokens (`bg-surface`, `text-ink`, `bg-brand`, ...). Components use only these names, so applying the brand is a one-block edit.
- `POST /api/revalidate` lets the API refresh cached pages by tag (secret-protected, off until `REVALIDATE_SECRET` is set).
- `robots.txt`, `sitemap.xml`, favicon, 404 and error pages, security headers, image optimization config (AVIF/WebP).

**Backend** (`backend/`): NestJS 12 on `NodeAdapter`, ESM, zod-validated environment, helmet, compression, CORS from config, rate limiting, `/api/health`, and a cache-header convention (`no-store` by default, `@PublicCache()` to opt in). Vitest unit and e2e tests.

**Repo**: npm workspaces, one `npm run dev` for both apps, `AGENTS.md`/`CLAUDE.md` with the working rules.

## How speed is designed in (and what addisB2B did differently)

| addisB2B | Here |
| --- | --- |
| Root layout read cookies (language, theme) on every request, so no page could be static or CDN-cached | Static shell for every public page; the only per-request code is opt-in and isolated in `<Suspense>` |
| Bootstrap + icon font + about 30 global CSS files (about 500 KB of source) loaded on every page, admin styles included | Tailwind only: **2.8 KB gzipped** on the home page, no icon font |
| 232 of 424 source files were `"use client"` | Server Components by default; the only client component of our own is the error page (it loads only if something fails) |
| A MutationObserver scanned and rewrote the page text at runtime to translate it | No runtime translation. Languages, if needed, become URL-based and prerendered (see open decisions) |
| Photos shipped as 2-3 MB PNGs, raw `<img>` in 14 files | `next/image` enforced by lint, AVIF/WebP, 30-day cache |
| API answered `no-store` for everything | `no-store` for private data, explicit public cache headers for public data |

Measured on the production build of the home page (gzipped): HTML 2.7 KB, CSS 2.8 KB, JS 179 KB. The response is a prerendered file (`x-nextjs-cache: HIT`, about 3 ms locally) and the CSS file is immutable-cached for a year. The 179 KB of JS is the React + Next router runtime, which every App Router page carries; it loads after the HTML has painted, and the rule is that pages add as little as possible on top of it.

Not measured yet: real-device scroll performance and Lighthouse. Those need real content and images, so they belong right after the first designed pages.

## Choices I made that you can reverse

- **NodeAdapter** over Fastify/Express: it is Nest's recommended adapter from 12.3 (about 5% faster than Fastify and 50% faster than Express in Nest's benchmark). The adapter is a small part of request time, so this matters less than the static frontend. It does not add ETags; the API relies on `Cache-Control` instead.
- **TypeScript 6**, not 7: `typescript-eslint` does not support 7 yet.
- **Fonts** (updated in M1): Poppins, which matches the logo, plus Noto Sans Ethiopic and Noto Kufi Arabic. Each page downloads only its own script's font (Latin pages: 3 small files).
- **No Content-Security-Policy** yet: a nonce-based CSP forces dynamic rendering, which would give up the static speed. A hash-based or static CSP is possible but needs a decision.
- **Removed from the Nest template**: `@nestjs/observe` (sends telemetry to an external service) and `@nestjs/mau` (a deploy tool). Neither was needed, and connecting an external service is your call. Observe can be added later if you want it.
- **Database (updated in M2):** PostgreSQL with Prisma 7 (decision D6), in `backend/prisma/`. Development runs PostgreSQL in Docker (`npm run db:up`). The types shared by the apps live in `packages/shared`. See [05-architecture.md](plan/05-architecture.md) and `backend/AGENTS.md`.

## Open decisions for planning

These are now worked out in the [system plan](plan/README.md) (decisions D1–D10 and the owner questions). The original list, roughly in the order they shape the work:

1. **Scope.** Is this a brochure site with enquiries, or does it take bookings and payments online? This decides almost everything below.
2. **Languages.** Which ones, and is any right-to-left? If more than one: language in the URL (`/en/...`, `/am/...`), never in a cookie, so pages stay static.
3. **Content and editing.** What are the content types (destinations, tours/packages, offers, blog, testimonials, FAQ)? Who edits them, and how: a custom admin area in this repo, or an external CMS? This decides what the API does.
4. **Data layer.** PostgreSQL is the likely fit. ORM choice: Prisma (what addisB2B uses) or Drizzle (now a first-party Nest package, lighter at runtime). No schema until step 3 is answered.
5. **Accounts and auth.** Do customers sign in, or only staff? Staff-only is much simpler.
6. **Images and media.** Where photos are stored and served from (affects `images.remotePatterns` and a CDN). I recommend storing originals once and letting Next.js serve optimized sizes.
7. **Hosting.** Vercel-style platform, or your own server/Docker? Self-hosting multiple instances needs a shared cache handler for the page cache; one instance does not. A CDN in front is strongly recommended for the speed goal.
8. **Brand.** Colors, logo, fonts, tone. Goes into `globals.css` tokens and `site.ts`.
9. **Third-party tools.** Analytics, WhatsApp/chat widget, maps, reviews. Each costs speed, so they are loaded late or on interaction.
10. **Sharing types between frontend and backend.** Options: generate them from an OpenAPI description, or a small shared package. Decide with step 3.
11. **Security headers.** The CSP question above, plus HTTPS/HSTS at the proxy.

## Known caveats

- Node here is 24.12; the Nest CLI's schematics dependency asks for 24.15 or newer. It installs and builds fine, but upgrading Node avoids warnings and possible `nest generate` problems.
- ESLint 9 shows a "no longer supported" notice; `eslint-config-next` is not yet validated against ESLint 10, so I stayed on 9.
- Nothing has been committed. The repository has no commits yet.
