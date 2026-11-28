import { SetMetadata } from '@nestjs/common';

export const PUBLIC_CACHE_KEY = 'public-cache';

export interface PublicCacheOptions {
  /** Seconds a shared cache (CDN, the Next.js server) may serve the response without asking the API. */
  sMaxAge: number;
  /** Seconds a stale copy may still be served while it is refreshed in the background. */
  staleWhileRevalidate?: number;
}

/**
 * Marks a GET route as safe to cache publicly (destinations, tour lists, content pages).
 * Everything without this decorator is sent `no-store`, so private data (bookings,
 * accounts, anything per-user) can never be cached by accident.
 */
export const PublicCache = (options: PublicCacheOptions) => SetMetadata(PUBLIC_CACHE_KEY, options);

export const NO_STORE = 'no-store';

export function cacheControlFor({ sMaxAge, staleWhileRevalidate }: PublicCacheOptions): string {
  const parts = ['public', 'max-age=0', `s-maxage=${sMaxAge}`];
  if (staleWhileRevalidate) parts.push(`stale-while-revalidate=${staleWhileRevalidate}`);
  return parts.join(', ');
}
