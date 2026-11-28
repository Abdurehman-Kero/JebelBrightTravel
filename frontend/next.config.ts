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

const nextConfig: NextConfig = {
  // Static shell (Partial Prerendering) served from the CDN; data is cached with `use cache`.
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  images: {
    // AVIF first, WebP fallback. Optimized variants are cached for 30 days.
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    // YouTube thumbnails for trip videos. Add the host of tour/destination photos once it is known.
    remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" }],
  },
  experimental: {
    // The root layout lives under /[lang], so URLs outside any language need their own 404 page.
    globalNotFound: true,
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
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
