// `npm run staff -- <command>` (development) or `node dist/cli/staff.js <command>` (server). See staff-cli.ts for the commands.
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { validateEnv } from '../config/env.js';
import { PrismaClient } from '../generated/prisma/client.js';
import { StaffAdmin } from '../modules/auth/staff-admin.js';
import { runStaffCli } from './staff-cli.js';

// The same checks as the API: in production the database URL must be set explicitly.
const env = validateEnv(process.env);
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: env.DATABASE_URL }) });
try {
  process.exitCode = await runStaffCli(process.argv.slice(2), new StaffAdmin(prisma));
} finally {
  await prisma.$disconnect();
}
