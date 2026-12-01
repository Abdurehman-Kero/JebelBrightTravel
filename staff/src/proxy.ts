import { NextResponse, type NextRequest } from "next/server";
import { hasLocale, LOCALE_COOKIE } from "@/i18n/config";

// A quick first check in front of every page: no session cookie at all means "go to the sign-in page", without waiting
// for the API. It only looks for the cookie's presence, so it proves nothing by itself: the real check (is this session
// alive, which role and areas) is `requireSession()` in lib/session.ts, called by every screen.
const SESSION_COOKIES = ["__Host-sid", "sid"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/sign-in" || pathname.startsWith("/sign-in/")) return NextResponse.next();
  // The link in the invitation email: the person has no account session yet. The page itself checks the link with the API.
  if (pathname.startsWith("/invite/")) return inviteResponse(request);
  if (SESSION_COOKIES.some((name) => request.cookies.has(name))) return NextResponse.next();
  return NextResponse.redirect(new URL("/sign-in", request.url));
}

/**
 * The invitation link ends with `?lang=am` (the language the CEO chose for the email). A visitor who has not picked a
 * language yet gets the page in that one; someone who already chose keeps their choice.
 */
function inviteResponse(request: NextRequest) {
  const lang = request.nextUrl.searchParams.get("lang");
  if (!lang || !hasLocale(lang) || request.cookies.has(LOCALE_COOKIE)) return NextResponse.next();
  // The page renders in this same request, so it must see the cookie too: add it to the request as well as the response.
  const headers = new Headers(request.headers);
  headers.set("cookie", [headers.get("cookie"), `${LOCALE_COOKIE}=${lang}`].filter(Boolean).join("; "));
  const response = NextResponse.next({ request: { headers } });
  response.cookies.set(LOCALE_COOKIE, lang, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  return response;
}

export const config = {
  // Everything except the API forward, Next's own files, the icon, the link-preview pictures (WhatsApp, Telegram and the like fetch them
  // without a session) and the app manifest with its icons (the browser fetches them without a session to decide whether the portal can be
  // installed). All of these are the same for everyone and hold nothing private. `robots.txt` is left out too, so it answers "not found" (no
  // rules) like a site without one, instead of redirecting a crawler to the sign-in page.
  matcher: ["/((?!api|_next/static|_next/image|icon.svg|apple-icon|opengraph-image|twitter-image|manifest.webmanifest|icons/|robots.txt).*)"],
};
