import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import compression from 'compression';
import helmet from 'helmet';
import type { Env } from './config/env.js';

/**
 * Everything that shapes HTTP behaviour. Shared by `main.ts` and the e2e tests so the
 * tests exercise the same prefix, headers, compression and CORS as production.
 */
export function configureApp(app: INestApplication) {
  const config = app.get<ConfigService<Env, true>>(ConfigService);

  app.setGlobalPrefix('api');
  app.use(helmet());
  app.use(compression());
  app.enableCors({
    origin: config.get('CORS_ORIGINS', { infer: true }),
    methods: ['GET', 'HEAD', 'POST', 'PATCH', 'DELETE'],
    maxAge: 86_400, // browsers cache the preflight answer for a day: one fewer round trip per call
  });
  app.enableShutdownHooks();
}
