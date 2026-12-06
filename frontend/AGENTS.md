<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## The request form

One form (`src/components/request/`) is used twice: as the `/[lang]/request` page and as the pop-up that every "Book" or "Request" link opens over the current page (`app/[lang]/(site)/@modal/(.)request/`, Next's intercepting route; `@modal/default.tsx` keeps it closed otherwise). `RequestDialog` is the window, `RequestForm` the two steps, `useRequest` the state and sending, `request-data.ts` the options both sides pass in. A new button must use `next/link` to `/{locale}/request?service=...`; a plain `<a>` reloads and lands on the full page instead.
