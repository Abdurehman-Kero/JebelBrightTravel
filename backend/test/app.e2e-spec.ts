import { Controller, Get } from '@nestjs/common';
import { NodeAdapter, type NestNodeApplication } from '@nestjs/platform-node';
import { Public } from '@nestjs/authentication';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { PublicCache } from '../src/common/public-cache.js';

// Stand-ins for the feature routes that do not exist yet. Every route needs a signed-in person unless it is @Public().
@Controller('probe')
@Public()
class ProbeController {
  @Get('private')
  privateRoute() {
    return { ok: true };
  }

  @Get('public')
  @PublicCache({ sMaxAge: 60, staleWhileRevalidate: 600 })
  publicRoute() {
    return { ok: true };
  }
}

describe('API (e2e)', () => {
  let app: NestNodeApplication;

  beforeAll(async () => {
    // ConfigModule validates the environment while AppModule is imported, so set it first.
    process.env.THROTTLE_LIMIT = '3';
    process.env.CORS_ORIGINS = 'http://localhost:3000';
    const { AppModule } = await import('../src/app.module.js');
    const { configureApp } = await import('../src/app.setup.js');

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
      controllers: [ProbeController],
    }).compile();
    app = moduleRef.createNestApplication<NestNodeApplication>(new NodeAdapter());
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('serves the health check under /api with security headers and no-store', async () => {
    const response = await request(app.getHttpServer()).get('/api/health').expect(200);
    expect(response.body).toEqual({ status: 'ok' });
    expect(response.headers['cache-control']).toBe('no-store');
    expect(response.headers['x-content-type-options']).toBe('nosniff');
    expect(response.headers['x-powered-by']).toBeUndefined();
  });

  it('reports readiness once the database answers, uncached', async () => {
    const response = await request(app.getHttpServer()).get('/api/health/ready').expect(200);
    expect(response.body).toEqual({ status: 'ok', database: 'up' });
    expect(response.headers['cache-control']).toBe('no-store');
  });

  it('marks only opted-in routes as publicly cacheable', async () => {
    const server = app.getHttpServer();
    const privateRoute = await request(server).get('/api/probe/private').expect(200);
    expect(privateRoute.headers['cache-control']).toBe('no-store');

    const publicRoute = await request(server).get('/api/probe/public').expect(200);
    expect(publicRoute.headers['cache-control']).toBe(
      'public, max-age=0, s-maxage=60, stale-while-revalidate=600',
    );
  });

  it('answers CORS preflight for the configured origin only', async () => {
    const server = app.getHttpServer();
    const allowed = await request(server)
      .options('/api/probe/public')
      .set('Origin', 'http://localhost:3000')
      .set('Access-Control-Request-Method', 'GET');
    expect(allowed.headers['access-control-allow-origin']).toBe('http://localhost:3000');

    const blocked = await request(server)
      .options('/api/probe/public')
      .set('Origin', 'https://evil.example')
      .set('Access-Control-Request-Method', 'GET');
    expect(blocked.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('returns a JSON 404 for unknown routes', async () => {
    const response = await request(app.getHttpServer()).get('/api/nope').expect(404);
    expect(response.body.statusCode).toBe(404);
  });

  it('rate limits routes beyond the configured limit but never the health check', async () => {
    const server = app.getHttpServer();
    for (let i = 0; i < 10; i++) await request(server).get('/api/health').expect(200);

    // The three earlier probe calls already used part of this client's allowance.
    const statuses: number[] = [];
    for (let i = 0; i < 5; i++) statuses.push((await request(server).get('/api/probe/private')).status);
    expect(statuses).toContain(429);
  });
});
