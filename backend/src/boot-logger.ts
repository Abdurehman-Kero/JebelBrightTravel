import { ConsoleLogger } from '@nestjs/common';

/**
 * Nest describes its own start-up in about 150 lines: every module initialized, every controller found, every route
 * mapped. `nest start --watch` reprints that block on every save, so in the `npm run dev` terminal it buries the output
 * of the website, the portal and our own code. Those contexts are counted here instead of printed, and `main.ts` reports
 * the totals in one line.
 *
 * Only `log` level is filtered, and only by context, so a warning or an error from any of them still shows, as does
 * every line our own services write.
 */
const startupContexts = new Set([
  'NestFactory',
  'InstanceLoader',
  'RoutesResolver',
  'RouterExplorer',
  'NestApplication',
  // `@nestjs/authentication` repeats the provider and session store it was given. `auth.module.ts` says the same, and
  // `test/auth-store.e2e-spec.ts` proves it; in the e2e run those two lines were 316 of the 348 printed.
  'AuthenticationModule',
]);

class BootLogger extends ConsoleLogger {
  controllers = 0;
  routes = 0;

  override log(message: any, ...optionalParams: any[]) {
    const last = optionalParams.at(-1);
    const context = typeof last === 'string' ? last : this.context;
    if (context !== undefined && startupContexts.has(context)) {
      if (context === 'RoutesResolver') this.controllers += 1;
      if (context === 'RouterExplorer') this.routes += 1;
      return;
    }
    super.log(message, ...optionalParams);
  }
}

/**
 * One instance for the whole process: `main.ts` gives it to `NestFactory.create` (early enough to catch the module lines)
 * and `configureApp` hands it to the app, so the e2e tests are quiet too without repeating this in nineteen test files.
 */
export const bootLogger = new BootLogger();
