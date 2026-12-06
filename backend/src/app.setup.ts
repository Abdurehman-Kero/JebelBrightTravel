import { StandardSchemaValidationPipe, type INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import compression from 'compression';
import helmet from 'helmet';
import { bootLogger } from './boot-logger.js';
import type { Env } from './config/env.js';

/**
 * Everything that shapes HTTP behaviour. Shared by `main.ts` and the e2e tests so the
 * tests exercise the same prefix, headers, compression and CORS as production.
 */
export function configureApp(app: INestApplication) {
  const config = app.get<ConfigService<Env, true>>(ConfigService);
  // Called before `init()`, so the e2e tests skip Nest's route lines too (`main.ts` sets the same logger earlier still).
  app.useLogger(bootLogger);
  const publicOrigins = config.get('CORS_ORIGINS', { infer: true });
  const staffOrigins = config.get('STAFF_ORIGINS', { infer: true });

  app.setGlobalPrefix('api');
  // Every `@Body({ schema })`, `@Query({ schema })` and `@Param({ schema })` is checked against its zod schema (400 when it does not fit),
  // and the handler receives the cleaned value (trimmed, lower-cased, ...).
  app.useGlobalPipes(new StandardSchemaValidationPipe());
  app.use(helmet());
  app.use(compression());
  // The website's origins may read the public routes. Only the Staff Portal's origins may also send the session cookie
  // (credentials), so a page on any other site can never act as a signed-in staff member.
  app.enableCors((request: { headers: { origin?: string } }, callback: (error: Error | null, options: object) => void) => {
    const origin = request.headers.origin;
    const staff = origin !== undefined && staffOrigins.includes(origin);
    const site = origin !== undefined && publicOrigins.includes(origin);
    callback(null, {
      origin: staff || site,
      credentials: staff,
      methods: ['GET', 'HEAD', 'POST', 'PATCH', 'DELETE'],
      maxAge: 86_400, // browsers cache the preflight answer for a day: one fewer round trip per call
    });
  });
  // Refuses a state-changing request that carries the session cookie from a page of another site (the same rule the
  // sign-in applies), unless the page is the Staff Portal.
  app.enableCsrfProtection({ trustedOrigins: staffOrigins });
  app.enableShutdownHooks();
}
