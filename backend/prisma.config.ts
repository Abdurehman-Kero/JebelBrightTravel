// Prisma CLI configuration (migrate, generate, seed). The running API reads its own settings from src/config/env.ts.
import 'dotenv/config';
import { defineConfig } from 'prisma/config';

// The same development database as docker-compose.yml (`npm run db:up`). Production always sets DATABASE_URL.
const developmentDatabaseUrl = 'postgresql://jebel:jebel_dev@127.0.0.1:5440/jebel_dev';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    // `npm run db:seed`: only runs when asked, never as a side effect of a migration.
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    url: process.env.DATABASE_URL ?? developmentDatabaseUrl,
  },
});
