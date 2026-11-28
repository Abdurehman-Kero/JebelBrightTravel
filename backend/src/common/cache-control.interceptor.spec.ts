import type { CallHandler, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { lastValueFrom, of, throwError } from 'rxjs';
import { CacheControlInterceptor } from './cache-control.interceptor.js';
import { PUBLIC_CACHE_KEY, cacheControlFor } from './public-cache.js';

function setup(options?: { sMaxAge: number; staleWhileRevalidate?: number }) {
  const headers: Record<string, string> = {};
  const response = {
    headersSent: false,
    setHeader: (name: string, value: string) => void (headers[name] = value),
  };
  const handler = () => undefined;
  const reflector = new Reflector();
  if (options) Reflect.defineMetadata(PUBLIC_CACHE_KEY, options, handler);

  const context = {
    getType: () => 'http',
    getHandler: () => handler,
    getClass: () => class {},
    switchToHttp: () => ({ getResponse: () => response }),
  } as unknown as ExecutionContext;

  return { headers, context, interceptor: new CacheControlInterceptor(reflector) };
}

describe('CacheControlInterceptor', () => {
  it('sends no-store when the route did not opt in', async () => {
    const { headers, context, interceptor } = setup();
    await lastValueFrom(interceptor.intercept(context, { handle: () => of('ok') } as CallHandler));
    expect(headers['Cache-Control']).toBe('no-store');
  });

  it('sends a public header once the handler succeeded', async () => {
    const options = { sMaxAge: 60, staleWhileRevalidate: 600 };
    const { headers, context, interceptor } = setup(options);
    await lastValueFrom(interceptor.intercept(context, { handle: () => of('ok') } as CallHandler));
    expect(headers['Cache-Control']).toBe(cacheControlFor(options));
    expect(headers['Cache-Control']).toBe(
      'public, max-age=0, s-maxage=60, stale-while-revalidate=600',
    );
  });

  it('never leaves a public header on a failed response', async () => {
    const { headers, context, interceptor } = setup({ sMaxAge: 60 });
    const failing = { handle: () => throwError(() => new Error('boom')) } as CallHandler;
    await expect(lastValueFrom(interceptor.intercept(context, failing))).rejects.toThrow('boom');
    expect(headers['Cache-Control']).toBe('no-store');
  });
});
