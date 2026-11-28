# Jebel Bright Travel

Travel-agency website, built to load and scroll like a static page.

| Folder | What | Stack | Dev URL |
| --- | --- | --- | --- |
| `frontend/` | Public website, 6 languages | Next.js 16 (Cache Components), React 19, Tailwind CSS 4 | http://localhost:3000 (opens /en) |
| `backend/` | API and database model | NestJS 12 (ESM, `NodeAdapter`), PostgreSQL + Prisma 7, zod, Vitest | http://localhost:4000/api/health |
| `packages/shared/` | What all apps agree on: stages, roles, services, money, phone numbers, booking references | TypeScript, zod | (library) |
| `staff/` | Staff Portal (design preview on sample data, 4 languages) | Next.js 16, React 19, Tailwind CSS 4, Vitest | http://localhost:3100 |

Planning notes, decisions and open questions: [docs/foundation.md](docs/foundation.md). Working rules (especially the speed rules): [AGENTS.md](AGENTS.md).

## Getting started

Needs Node 22.12 or newer (Node 24.15+ recommended: the Nest CLI's schematics package asks for it) and Docker (for the development database).

```bash
npm install        # also builds packages/shared and generates the database client
npm run db:up      # PostgreSQL in Docker (127.0.0.1:5440)
npm run db:deploy  # create the tables from the migrations (then npm run db:seed adds reference and sample data)
npm run dev        # API, website and Staff Portal preview together
```

All apps run without further configuration. Optional settings are documented in `backend/.env.example` and `frontend/.env.example`. The Staff Portal preview still uses its own sample data and saves nothing; the database is used by the API only (so far its health check and the tests). After you change `packages/shared`, `npm run dev` rebuilds it by itself; otherwise run `npm run build:shared`.

## Commands (from the repo root)

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the API (watch mode), the website and the Staff Portal preview (dev servers) |
| `npm run build` | Builds all three apps for production |
| `npm start` | Runs the three production builds |
| `npm run lint` | Lints all apps |
| `npm run typecheck` | Type-checks all apps |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e -w backend` | API end-to-end tests (need `npm run db:up`; they use their own `jebel_test` database) |
| `npm run validate` | lint + typecheck + tests |
| `npm run db:up` / `db:down` | Start / stop the development PostgreSQL (Docker) |
| `npm run db:deploy` | Apply the existing migrations (what a fresh checkout needs) |
| `npm run db:migrate` | Create and apply a new migration after editing `backend/prisma/schema.prisma` |
| `npm run db:seed` | Reference data, plus invented sample data outside production (safe to run again) |
| `npm run db:reset` | Delete the development data and start again from the migrations and the seed |
| `npm run db:studio` | Browse the data in Prisma Studio |

Run a single app with `-w`, for example `npm run dev -w frontend`.

## Layout

```
frontend/src/app/[lang]/        pages per language (/en, /om, /am, /ar, /so, /ti); (site) = public pages
frontend/src/app/globals.css    brand tokens (navy #1F2F63, sky #16AADA), fonts per script, speed helpers
frontend/src/i18n/              language config and dictionaries (every word on the site)
frontend/src/content/           agency details (real) and sample content (marked "Sample")
frontend/src/components/        site chrome, home sections, small UI pieces (server components by default)
frontend/public/brand/          logo SVGs traced from the owner's files
staff/src/app/(portal)/         Staff Portal screens: Today, Inbox, Bookings, Booking detail, Menu, placeholders
staff/src/data/                 sample data, booking rules and the booking state machine (with tests)
staff/src/components/           frame (sidebar, bars), per-screen components, small UI pieces
staff/src/i18n/                 English, Afaan Oromoo, Amharic and Arabic dictionaries (every word in the portal)
packages/shared/src/            stages, roles, services, money, phone and reference helpers (one definition for every app)
backend/prisma/                 schema.prisma (the data model), migrations, seed script
backend/src/database/           the database client for the API
backend/src/modules/            one folder per feature (health so far)
backend/src/common/             cross-cutting code (cache headers)
backend/src/config/env.ts       every environment variable, validated at boot
docs/plan/                      the agreed system plan; docs/brand/ = the owner's brand files
```
