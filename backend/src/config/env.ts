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

/** Where the Staff Portal runs on a developer's machine: the address in the invitation links unless STAFF_PORTAL_URL says otherwise. */
export const DEVELOPMENT_STAFF_PORTAL_URL = 'http://localhost:3100';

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
    // Origins (comma separated) of the Staff Portal. Only these may call the staff routes with the session cookie.
    STAFF_ORIGINS: z.string().default('http://localhost:3100').transform(commaList),
    // The Staff Portal's public address, used in the "choose your password" links the API sends to new staff.
    STAFF_PORTAL_URL: z
      .string()
      .url()
      .transform((value) => value.replace(/\/+$/, ''))
      .default(DEVELOPMENT_STAFF_PORTAL_URL),
    // Staff emails (invitations): sent through this SMTP server, for example smtp://user:password@smtp.example.com:587.
    // Without it nothing is sent: the admin is shown the invitation link instead and passes it on by hand (development also logs it).
    // With it, the link goes only in the email to the new person (the admin never sees it).
    SMTP_URL: z.string().url().optional(),
    // Staff emails through Brevo's web API instead (a key from Brevo > SMTP & API > API keys; chosen before SMTP_URL when both are set). This is the
    // one that works on Render's free plan, which blocks every outgoing SMTP port. MAIL_FROM's address must be a sender verified in Brevo.
    BREVO_API_KEY: z.string().min(10).optional(),
    // Emails (comma separated) of the people who get an alert when a request arrives from the website (optional: the Staff Portal's Inbox
    // always has the request; this only saves keeping it open). Needs SMTP_URL.
    REQUEST_NOTIFY_EMAILS: z
      .string()
      .default('')
      .transform(commaList)
      .pipe(z.array(z.email())),
    // Who the emails come from: `Name <address>` or just an address.
    MAIL_FROM: z.string().min(3).default('Jebel Bright Travel <no-reply@jebelbrighttravel.com>'),
    // Where uploaded website photos live. "local" keeps them in STORAGE_ROOT on the server's disk (development, or a server
    // with a persistent volume); "s3" uses an S3-compatible bucket (AWS S3, Cloudflare R2, MinIO) with the usual
    // AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY variables.
    STORAGE_DRIVER: z.enum(['local', 's3']).default('local'),
    // Defaults to ./storage next to where the API runs (development); production must set it.
    STORAGE_ROOT: z.string().min(1).optional(),
    S3_BUCKET: z.string().min(1).optional(),
    // Customers' documents (passports, photos, receipts) go to a PRIVATE bucket, never the public one above: they are only reached through the API.
    S3_PRIVATE_BUCKET: z.string().min(1).optional(),
    S3_REGION: z.string().min(1).optional(),
    S3_ENDPOINT: z.string().url().optional(),
    // The public website (Next.js). When content changes the API tells it to refresh the pages that show it:
    // POST {FRONTEND_URL}/api/revalidate with REVALIDATE_SECRET (the same value the website has). Without the
    // secret nothing is sent and the pages refresh on their own timer (a few minutes).
    FRONTEND_URL: z
      .string()
      .url()
      .transform((value) => value.replace(/\/+$/, ''))
      .default('http://localhost:3000'),
    REVALIDATE_SECRET: z.string().min(16, 'at least 16 characters').optional(),
    // The session cookie is Secure (HTTPS only; browsers also accept it from http://localhost). Turn off only for a
    // development machine reached over plain HTTP by another name.
    AUTH_COOKIE_SECURE: z
      .enum(['true', 'false'])
      .default('true')
      .transform((value) => value === 'true'),
    // PostgreSQL connection string: postgresql://USER:PASSWORD@HOST:PORT/DATABASE
    DATABASE_URL: z
      .string()
      .regex(/^postgres(ql)?:\/\//, 'must be a PostgreSQL connection string (postgresql://...)')
      .default(DEVELOPMENT_DATABASE_URL),
  })
  .refine((env) => env.NODE_ENV !== 'production' || env.DATABASE_URL !== DEVELOPMENT_DATABASE_URL, {
    message: 'DATABASE_URL must be set in production (the default is the local development database)',
    path: ['DATABASE_URL'],
  })
  .refine((env) => env.NODE_ENV !== 'production' || env.STAFF_PORTAL_URL !== DEVELOPMENT_STAFF_PORTAL_URL, {
    message: 'STAFF_PORTAL_URL must be set in production (invitation links would point at localhost)',
    path: ['STAFF_PORTAL_URL'],
  })
  .refine((env) => env.STORAGE_DRIVER !== 's3' || (env.S3_BUCKET && env.S3_REGION), {
    message: 'STORAGE_DRIVER=s3 needs S3_BUCKET and S3_REGION',
    path: ['S3_BUCKET'],
  })
  .refine((env) => env.STORAGE_DRIVER !== 's3' || (env.S3_PRIVATE_BUCKET && env.S3_PRIVATE_BUCKET !== env.S3_BUCKET), {
    message: "STORAGE_DRIVER=s3 needs S3_PRIVATE_BUCKET, a different bucket from the public S3_BUCKET (it holds the customers' documents)",
    path: ['S3_PRIVATE_BUCKET'],
  })
  .refine((env) => env.NODE_ENV !== 'production' || env.STORAGE_DRIVER === 's3' || env.STORAGE_ROOT !== undefined, {
    message: 'In production set STORAGE_ROOT (a persistent folder) or use STORAGE_DRIVER=s3: the default ./storage is lost when the server is rebuilt',
    path: ['STORAGE_ROOT'],
  })
  .refine((env) => env.NODE_ENV !== 'production' || env.AUTH_COOKIE_SECURE, {
    message: 'AUTH_COOKIE_SECURE must stay true in production',
    path: ['AUTH_COOKIE_SECURE'],
  });

export type Env = z.infer<typeof envSchema>;

/** `ConfigModule.forRoot({ validate })` hook: returns only the validated variables. */
export function validateEnv(config: Record<string, unknown>): Env {
  // Neon Object Storage injects the AWS-standard names (AWS_REGION, AWS_ENDPOINT_URL_S3, plus the two keys the S3 client reads itself);
  // they fill S3_REGION and S3_ENDPOINT when those are not set, so `neon env pull` output works with only the bucket names added.
  const withNeonStorage = {
    ...config,
    S3_REGION: config.S3_REGION || config.AWS_REGION || undefined,
    S3_ENDPOINT: config.S3_ENDPOINT || config.AWS_ENDPOINT_URL_S3 || undefined,
  };
  const result = envSchema.safeParse(withNeonStorage);
  if (!result.success) {
    throw new Error(`Invalid environment configuration:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}
