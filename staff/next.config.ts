import type { NextConfig } from "next";

// The Staff Portal is a separate app (decision D5): it is behind a login, rendered per request, and must never
// appear in search results or inside another site's frame.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "same-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

// Search engines are told to keep every page out of their results. The link-preview picture, the app icons and the app manifest are the
// exception: the same for everyone, nothing private, and a crawler that makes the preview (Telegram, WhatsApp, Facebook, Slack...) may treat a
// picture marked "noindex" as one it should not show. `proxy.ts` leaves the same files outside the sign-in check.
const openFiles = "opengraph-image|twitter-image|apple-icon|manifest[.]webmanifest|icons/|icon[.]svg";

// The browser only ever talks to this app: `/api/...` is forwarded to the API (src/lib/session.ts reads the same variable).
// That keeps the session cookie on this app's own address (no cross-site cookies, no CORS), and the sign-in forms need
// no API address. In production set API_ORIGIN to the API's internal or public address.
const apiOrigin = (process.env.API_ORIGIN ?? "http://127.0.0.1:4000").replace(/\/+$/, "");

// On Vercel a missing address would silently fall back to the development one and leave the portal unable to sign anyone in: stop the build instead.
if (process.env.VERCEL && !process.env.API_ORIGIN) {
  throw new Error("API_ORIGIN must be set in the Vercel project's Environment Variables (see docs/deploy-beta.md).");
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // The floating Next.js badge of `npm run dev` sat on top of the sidebar's Sign out button. Errors still show as an overlay.
  devIndicators: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: `/((?!${openFiles}).*)`, headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${apiOrigin}/api/:path*` }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
