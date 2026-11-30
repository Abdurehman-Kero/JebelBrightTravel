import { NodeAdapter, type NestNodeApplication } from '@nestjs/platform-node';
import { Test } from '@nestjs/testing';
import { AuthenticationStorage } from '@nestjs/authentication';
import { authenticationStoreContract } from '@nestjs/authentication/testing';
import type { PrismaService } from '../src/database/prisma.service.js';
import { StaffAuthStore } from '../src/modules/auth/staff-auth.store.js';
import { emptyDatabase } from './empty-database.js';

// The authentication package ships the rules every session store must follow (one conditional write where two requests
// could race). This runs them against our PostgreSQL store, with the parallel cases on.
describe('StaffAuthStore passes the authentication package contract suite', () => {
  let app: NestNodeApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    const { AppModule } = await import('../src/app.module.js');
    const { PrismaService: Prisma } = await import('../src/database/prisma.service.js');
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication<NestNodeApplication>(new NodeAdapter());
    await app.init();
    prisma = app.get(Prisma);
    await emptyDatabase(prisma);
  });

  afterAll(async () => {
    await app.close();
  });

  const cases = authenticationStoreContract(
    () => {
      const store = new StaffAuthStore(prisma, new AuthenticationStorage());
      return { sessions: store };
    },
    { contracts: ['sessions'], concurrent: true },
  );

  it('has cases to run', () => {
    expect(cases.length).toBeGreaterThan(3);
  });

  for (const testCase of cases) {
    it(testCase.name, () => testCase.run());
  }
});
