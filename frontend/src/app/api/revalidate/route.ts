import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";

// Called by the API when public content changes (a tour is edited, a destination is added...).
// It marks the tagged cache entries stale; the next visitor still gets the old page instantly
// while the new one is built in the background ("max" = stale-while-revalidate), so nobody waits.
//
//   POST /api/revalidate
//   x-revalidate-secret: <REVALIDATE_SECRET>
//   { "tags": ["tours", "tour:kilimanjaro"] }
//
// Disabled (always 401) until REVALIDATE_SECRET is set.

const MAX_TAGS = 50;
const MAX_TAG_LENGTH = 256; // Next.js ignores longer tags.

function hasValidSecret(request: Request): boolean {
  const expected = process.env.REVALIDATE_SECRET;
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

  for (const tag of tags) revalidateTag(tag, "max");
  return Response.json({ revalidated: tags });
}
