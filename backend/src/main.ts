import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { NodeAdapter, type NestNodeApplication } from '@nestjs/platform-node';
import { AppModule } from './app.module.js';
import { configureApp } from './app.setup.js';
import type { Env } from './config/env.js';

// NodeAdapter is the adapter Nest recommends from v12.3 (fastest; becomes the default in v13).
const app = await NestFactory.create<NestNodeApplication>(AppModule, new NodeAdapter());
configureApp(app);

// Keep idle connections open longer than a typical proxy / load-balancer timeout (60 s),
// so the proxy never reuses a connection that Node has just closed.
app.getHttpServer().keepAliveTimeout = 65_000;

const config = app.get<ConfigService<Env, true>>(ConfigService);
await app.listen(config.get('PORT', { infer: true }), config.get('HOST', { infer: true }));
