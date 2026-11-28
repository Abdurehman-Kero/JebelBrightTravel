import { z } from 'zod';

const commaList = (value: string) =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

/**
 * The development database of docker-compose.yml (`npm run db:up`). It is only a default for a developer's machine:
 * production must set DATABASE_URL, and the API refuses to start in production with this one.
 */
export const DEVELOPMENT_DATABASE_URL = 'postgresql://jebel:jebel_dev@127.0.0.1:5440/jebel_dev';

/**
 * Every environment variable the API reads. The app refuses to start when one is
 * invalid, so a bad deployment fails at boot instead of on the first request.
 */
export const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    // Loopback by default so a dev machine does not expose the API on the network.
    // Production sets HOST=0.0.0.0 (or the container's interface).
    HOST: z.string().min(1).default('127.0.0.1'),
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    // Origins (comma separated) that may call the API from a browser.
    CORS_ORIGINS: z.string().default('http://localhost:3000').transform(commaList),
    THROTTLE_TTL_MS: z.coerce.number().int().positive().default(60_000),
    THROTTLE_LIMIT: z.coerce.number().int().positive().default(120),
    // PostgreSQL connection string: postgresql://USER:PASSWORD@HOST:PORT/DATABASE
    DATABASE_URL: z
      .string()
      .regex(/^postgres(ql)?:\/\//, 'must be a PostgreSQL connection string (postgresql://...)')
      .default(DEVELOPMENT_DATABASE_URL),
  })
  .refine((env) => env.NODE_ENV !== 'production' || env.DATABASE_URL !== DEVELOPMENT_DATABASE_URL, {
    message: 'DATABASE_URL must be set in production (the default is the local development database)',
    path: ['DATABASE_URL'],
  });

export type Env = z.infer<typeof envSchema>;

/** `ConfigModule.forRoot({ validate })` hook: returns only the validated variables. */
export function validateEnv(config: Record<string, unknown>): Env {
  const result = envSchema.safeParse(config);
  if (!result.success) {
    throw new Error(`Invalid environment configuration:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}
