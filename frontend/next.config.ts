import type { NextConfig } from "next";

// Applied to every response. Deliberately no Content-Security-Policy yet: a nonce-based CSP
// forces dynamic rendering, which would give up the static speed this project is built on.
// See docs/foundation.md ("Open decisions") before adding one.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

// Where the API runs, as seen from this server. Pictures that staff upload are stored by the API and shown on this site's own
// address (`/media/<key>`), so no picture ever comes from another website; the same address is used by `src/lib/content.ts`.
const apiOrigin = (process.env.API_ORIGIN ?? "http://127.0.0.1:4000").replace(/\/+$/, "");

// On Vercel a missing address would silently fall back to the development one and ship a site with no content: stop the build instead.
if (process.env.VERCEL && (!process.env.API_ORIGIN || !process.env.SITE_URL)) {
  throw new Error("API_ORIGIN and SITE_URL must be set in the Vercel project's Environment Variables (see docs/deploy-beta.md).");
}

const nextConfig: NextConfig = {
  // Static shell (Partial Prerendering) served from the CDN; data is cached with `use cache`.
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  images: {
    // AVIF first, WebP fallback. Optimized variants are cached for 30 days.
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    // No remotePatterns on purpose: every picture is a file in the project (src/assets), including the video covers, so
    // the site never depends on another website for an image. Pictures that staff upload are stored by the API and shown at our
    // own `/media/<key>` address (see the rewrite below), so they are never "remote" either.
  },
  experimental: {
    // The root layout lives under /[lang], so URLs outside any language need their own 404 page.
    globalNotFound: true,
  },
  // `npm run dev` prints a line per request. The pages are worth seeing; the pictures are not: one gallery page asks for
  // 71 of them and buries everything else. Development only, so the production build is unaffected.
  logging: {
    incomingRequests: {
      ignore: [/^\/_next\/image/, /^\/(media|icons|brand)\//, /^\/(favicon|apple-icon|opengraph-image|twitter-image|manifest)/],
    },
    // Next forwards the browser's errors to the terminal. Chrome extensions put their own attributes on <html> and <body>
    // (crxlauncher, ColorZilla's cz-shortcut-listen), which React reports as a hydration mismatch on every page load: a
    // 40-line red block, three times a visit, about something that is not in our code. Client errors still show in the
    // browser's console and in Next's error overlay, which is where client code is debugged. Set it to 'warn' to restore.
    browserToTerminal: false,
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async rewrites() {
    return [
      { source: "/media/:key", destination: `${apiOrigin}/api/public/media/:key` },
      // The request form sends its request to our own API (it lands in the Staff Portal's Inbox); the browser only ever talks to this address.
      { source: "/api/requests", destination: `${apiOrigin}/api/public/requests` },
    ];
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
