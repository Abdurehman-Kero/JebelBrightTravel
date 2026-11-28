# AGENTS.md

## NestJS

This app's version of NestJS is likely newer than what you know. https://docs.nestjs.com/llms.txt indexes its documentation, with a markdown page per chapter.

The official NestJS agent skills are installed with `npx @nestjs/skills add --agent all`, which also updates them: the mistakes agents make in Nest apps, with recipes checked on the released packages. An agent loads a skill when a task matches it.

Nest has first-party packages for these, so check them before adding another library or writing your own:

- Databases: [`@nestjs/typeorm`](https://docs.nestjs.com/data/typeorm.md), [`@nestjs/drizzle`](https://docs.nestjs.com/data/drizzle.md), [`@nestjs/mongoose`](https://docs.nestjs.com/data/mongodb.md), [`@nestjs/sequelize`](https://docs.nestjs.com/data/sequelize.md).
- OpenAPI: [`@nestjs/swagger`](https://docs.nestjs.com/openapi/introduction.md). GraphQL: [`@nestjs/graphql`](https://docs.nestjs.com/graphql/quick-start.md). WebSockets: [`@nestjs/websockets`](https://docs.nestjs.com/websockets/gateways.md). Microservices: [`@nestjs/microservices`](https://docs.nestjs.com/microservices/basics.md).
- Sign-in: [`@nestjs/authentication`](https://docs.nestjs.com/security/authentication.md). Permissions: [`@nestjs/authorization`](https://docs.nestjs.com/security/authorization.md). Rate limiting: [`@nestjs/throttler`](https://docs.nestjs.com/security/rate-limiting.md).
- Configuration: [`@nestjs/config`](https://docs.nestjs.com/application/configuration.md). Caching: [`@nestjs/cache-manager`](https://docs.nestjs.com/data/caching.md). Health checks: [`@nestjs/terminus`](https://docs.nestjs.com/reliability/terminus.md). Events inside the app: [`@nestjs/event-emitter`](https://docs.nestjs.com/application/events.md).
- Email: [`@nestjs/mail`](https://docs.nestjs.com/application/mail.md). Files, S3 included: [`@nestjs/storage`](https://docs.nestjs.com/application/file-storage.md). Translations: [`@nestjs/i18n`](https://docs.nestjs.com/application/i18n.md).
- Retries, timeouts and circuit breakers: [`@nestjs/resilience`](https://docs.nestjs.com/reliability/resilience.md).
- Idempotency keys: [`@nestjs/idempotency`](https://docs.nestjs.com/reliability/idempotency.md). Transactional outbox: [`@nestjs/outbox`](https://docs.nestjs.com/reliability/outbox.md). Sending and receiving webhooks: [`@nestjs/webhooks`](https://docs.nestjs.com/http/webhooks.md).
- Queues: [`@nestjs/bullmq`](https://docs.nestjs.com/application/queues.md). Scheduled jobs: [`@nestjs/schedule`](https://docs.nestjs.com/application/task-scheduling.md).
- Running a scheduled job on one instance, and locks: [`@nestjs/locks`](https://docs.nestjs.com/reliability/locks.md). Processes that take days: [`@nestjs/workflows`](https://docs.nestjs.com/reliability/workflows.md).
- Language models, tools and agents: [`@nestjs/ai`](https://docs.nestjs.com/ai/overview.md). MCP servers: [`@nestjs/mcp`](https://docs.nestjs.com/mcp/overview.md).

Validation works with Zod, Valibot, ArkType or any other Standard Schema library, with no classes or decorator metadata: `StandardSchemaValidationPipe` with `@Body({ schema })` or `@Param('id', { schema })` (https://docs.nestjs.com/application/validation.md). `class-validator` still works, through `ValidationPipe`.

`NodeAdapter` from `@nestjs/platform-node` is the fastest HTTP adapter, ahead of Fastify (https://docs.nestjs.com/http/performance.md).

A route handler can return a web `Response`, a `ReadableStream` or an async generator, and Nest streams it as it's produced (https://docs.nestjs.com/http/streaming-responses.md).

Nest's packages are ESM only, and this project is ESM too: relative imports end in `.js`, `__dirname` doesn't exist (use `import.meta.dirname`), and tests run on Vitest, so mocks are `vi.fn()`, not `jest.fn()`.

## This project

- `src/main.ts` creates the app on `NodeAdapter`; `src/app.setup.ts` holds the HTTP setup (global prefix `/api`, helmet, compression, CORS) and is shared with the e2e test, so tests run the production setup.
- `src/app.module.ts` is the root module. Features live in `src/modules/<feature>/` (module, controller, service, schemas); cross-cutting code lives in `src/common/`.
- `src/config/env.ts` is the single source of truth for environment variables (zod). Add new variables there, and to `.env.example`.
- Every response is `Cache-Control: no-store` unless the route has `@PublicCache({ sMaxAge, staleWhileRevalidate })` (`src/common/public-cache.ts`). Only mark routes that return the same data for every visitor.
- Unit tests sit beside the code as `*.spec.ts` (no database needed); the e2e tests are in `test/` and use a real database. Run `npm test`, `npm run test:e2e`, `npm run lint`, `npm run typecheck`.

## Database (PostgreSQL + Prisma 7, decision D6)

- **Start it:** `npm run db:up` at the repo root (Docker; PostgreSQL 17 on 127.0.0.1:5440, see `docker-compose.yml`), then `npm run db:deploy` (applies the migrations) and `npm run db:seed`. `DATABASE_URL` is in `src/config/env.ts`; the default is the development container, and the API refuses to start in production with it.
- **The model** is `prisma/schema.prisma` (the data model of `docs/plan/05-architecture.md`). Money is whole santim in `BigInt` columns, translated text is `Json` (`{ en, om?, ... }`), IDs are UUIDv7, tables are snake_case plurals. The generated client lives in `src/generated/prisma` (git-ignored; `npm install` and `npm run build` generate it, `npm run db:generate` does it by hand). Import it with the `.js` extension: `../generated/prisma/client.js`.
- **Install `prisma@7`, never `prisma@latest`:** the npm `latest` tag is a Prisma 8 pre-release that has no `migrate` or `generate`. Keep `prisma`, `@prisma/client` and `@prisma/adapter-pg` on the same 7.x version. Prisma 7 does not load `.env` by itself (`prisma.config.ts` imports `dotenv/config`) and has no `beforeExit` hook (use the Nest lifecycle hooks in `PrismaService`).
- **Change the schema:** edit `schema.prisma`, run `npm run db:migrate -w backend -- --name what_changed` (interactive; for a change Prisma warns about, write the SQL with `prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --script` into a new folder under `prisma/migrations/`), then `npm run db:deploy`. Never edit a migration that has been applied elsewhere. CHECK constraints (phone and reference formats, non-negative money, seat limits, reasons for lost or cancelled bookings) are plain SQL at the end of the first migration: Prisma cannot express them, and `test/database.e2e-spec.ts` proves each one.
- **Enums** in the schema must match the lists in `packages/shared` (`src/database/enums.spec.ts` fails when they drift): change both together.
- **Seed:** `prisma/seed.ts` creates reference data (services, visa products, the agency's real contact details) always, and invented sample data (staff, packages, customers, 14 bookings mirroring the Staff Portal preview) outside production. It is safe to run again: nothing is overwritten. `npm run db:reset -w backend` starts from scratch.
- **Tests:** e2e tests run against a separate database, `jebel_test`, which `test/global-setup.ts` creates and migrates (the server must be running: `npm run db:up`). `test/empty-database.ts` refuses to empty any database whose name does not end in `_test`.
- **Not here yet:** sign-in tables (credentials, sessions, two-step codes) come with the authentication library; file storage, the notification sender and the staff and public endpoints are the next steps of milestones M2 to M5.
- `GET /api/health` is liveness (no database); `GET /api/health/ready` checks the database and answers 503 when it is down.
