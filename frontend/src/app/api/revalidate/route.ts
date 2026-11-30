import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";

// Called by the API when public content changes (a gallery photo, a video, the phone number... edited in the Staff Portal).
// It expires the tagged cache entries at once: the next visitor of each page waits for one fresh build (a fraction of a
// second) instead of getting the old page and the new one only on the visit after. That matters here because the person who
// just saved a change opens the site to check it. Content changes are rare, so the cost is one slower visit per page per edit.
//
//   POST /api/revalidate
//   x-revalidate-secret: <REVALIDATE_SECRET>
//   { "tags": ["tours", "tour:kilimanjaro"] }
//
// Disabled (always 401) until REVALIDATE_SECRET is set. Only in `npm run dev` (NODE_ENV=development) a built-in
// development secret is used when none is set, the same one the API falls back to
// (backend/src/modules/website/revalidate.service.ts), so a saved change shows up without any setup.

const MAX_TAGS = 50;
const MAX_TAG_LENGTH = 256; // Next.js ignores longer tags.
const DEVELOPMENT_SECRET = "jebel-development-revalidate-secret";

function hasValidSecret(request: Request): boolean {
  // `||`, not `??`: a copied .env.example has the variable present but empty.
  const expected = process.env.REVALIDATE_SECRET || (process.env.NODE_ENV === "development" ? DEVELOPMENT_SECRET : undefined);
  const given = request.headers.get("x-revalidate-secret");
  if (!expected || !given) return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(given);
  return a.length === b.length && timingSafeEqual(a, b);
}

function parseTags(body: unknown): string[] | null {
  const tags = (body as { tags?: unknown } | null)?.tags;
  if (!Array.isArray(tags) || tags.length === 0 || tags.length > MAX_TAGS) return null;
  const valid = tags.every(
    (tag) => typeof tag === "string" && tag.length > 0 && tag.length <= MAX_TAG_LENGTH,
  );
  return valid ? (tags as string[]) : null;
}

export async function POST(request: Request) {
  if (!hasValidSecret(request)) {
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const tags = parseTags(body);
  if (!tags) {
    return Response.json(
      { message: `Body must be { "tags": string[] } with 1-${MAX_TAGS} tags.` },
      { status: 400 },
    );
  }

  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  return Response.json({ revalidated: tags });
}
