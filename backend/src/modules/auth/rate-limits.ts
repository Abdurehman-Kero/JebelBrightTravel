/** Sign-in, password and invitation routes get their own, tighter limit than the rest of the API (on top of the per-account lock). */
export const signInLimit = { default: { limit: 10, ttl: 60_000 } };
