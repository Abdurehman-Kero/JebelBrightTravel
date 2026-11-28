import {
  Injectable,
  type CallHandler,
  type ExecutionContext,
  type NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { NodeResponse } from '@nestjs/platform-node';
import { tap } from 'rxjs';
import {
  NO_STORE,
  PUBLIC_CACHE_KEY,
  cacheControlFor,
  type PublicCacheOptions,
} from './public-cache.js';

/**
 * Sets `Cache-Control` on every response: `no-store` unless the route opted in with
 * `@PublicCache()`. The public header is applied only once the handler succeeded, so
 * an error response can never be cached by a CDN.
 */
@Injectable()
export class CacheControlInterceptor implements NestInterceptor {
  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler) {
    if (context.getType() !== 'http') return next.handle();

    const response = context.switchToHttp().getResponse<NodeResponse>();
    response.setHeader('Cache-Control', NO_STORE);

    const options = this.reflector.getAllAndOverride<PublicCacheOptions | undefined>(
      PUBLIC_CACHE_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!options) return next.handle();

    return next.handle().pipe(
      tap(() => {
        if (!response.headersSent) response.setHeader('Cache-Control', cacheControlFor(options));
      }),
    );
  }
}
