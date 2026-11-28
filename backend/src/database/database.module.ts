import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';

/** The one database client, available to every feature module without importing this module again. */
@Global()
@Module({ providers: [PrismaService], exports: [PrismaService] })
export class DatabaseModule {}
