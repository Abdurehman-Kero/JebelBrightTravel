import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { NodeAdapter, type NestNodeApplication } from '@nestjs/platform-node';
import { AppModule } from './app.module.js';
import { configureApp } from './app.setup.js';
import { bootLogger } from './boot-logger.js';
import type { Env } from './config/env.js';

// NodeAdapter is the adapter Nest recommends from v12.3 (fastest; becomes the default in v13).
// The logger is given here, not after, so Nest's module lines are counted rather than printed (see boot-logger.ts); the "Ready on" line at the end replaces them.
const app = await NestFactory.create<NestNodeApplication>(AppModule, new NodeAdapter(), { logger: bootLogger });
configureApp(app);

// Keep idle connections open longer than a typical proxy / load-balancer timeout (60 s),
// so the proxy never reuses a connection that Node has just closed.
app.getHttpServer().keepAliveTimeout = 65_000;

const config = app.get<ConfigService<Env, true>>(ConfigService);
const host = config.get('HOST', { infer: true });
const port = config.get('PORT', { infer: true });
await app.listen(port, host);
// The one line that replaces Nest's start-up block, with what that block was worth knowing for.
bootLogger.log(`Ready on http://${host}:${port}/api (${bootLogger.controllers} controllers, ${bootLogger.routes} routes)`, 'Jebel API');
