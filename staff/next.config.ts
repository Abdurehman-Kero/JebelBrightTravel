import type { NextConfig } from "next";

// The Staff Portal is a separate app (decision D5): it is behind a login, rendered per request, and must never
// appear in search results or inside another site's frame.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "same-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=(), payment=()" },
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
  // `proxy.ts` (the sign-in check) makes Next keep a copy of each request body, 10 MB at most by default: a file of almost 10 MB sent in the Chat or on
  // a booking would reach the API cut short. The API's own limit (10 MB per file) decides what is too big.
  experimental: { proxyClientMaxBodySize: "12mb" },
  // The floating Next.js badge of `npm run dev` sat on top of the sidebar's Sign out button. Errors still show as an overlay.
  devIndicators: false,
  // `npm run dev` prints a line per request. Screens are worth seeing; the icons, the manifest and the pictures of the
  // Website area are not. Development only, so the production build is unaffected.
  logging: {
    incomingRequests: {
      ignore: [/^\/_next\/image/, /^\/(icons|media)\//, /^\/(favicon|apple-icon|opengraph-image|twitter-image|manifest)/],
    },
    // Same as the website: browser extensions add attributes to <html> and <body>, React calls that a hydration mismatch,
    // and the terminal filled with a red block that is not about our code. Errors still show in the browser. 'warn' restores it.
    browserToTerminal: false,
  },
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
