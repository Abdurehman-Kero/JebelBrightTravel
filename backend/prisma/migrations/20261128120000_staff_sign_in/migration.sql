-- CreateTable
CREATE TABLE "staff_credentials" (
    "staffUserId" UUID NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "passwordChangedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "failedAttempts" INTEGER NOT NULL DEFAULT 0,
    "lockedUntil" TIMESTAMPTZ(3),

    CONSTRAINT "staff_credentials_pkey" PRIMARY KEY ("staffUserId")
);

-- CreateTable
CREATE TABLE "staff_sessions" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL,
    "expiresAt" TIMESTAMPTZ(3) NOT NULL,
    "lastActiveAt" TIMESTAMPTZ(3) NOT NULL,
    "mfa" TEXT,
    "metadata" JSONB,

    CONSTRAINT "staff_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "staff_totps" (
    "userId" TEXT NOT NULL,
    "secret" TEXT NOT NULL,
    "confirmed" BOOLEAN NOT NULL DEFAULT false,
    "pendingSecret" TEXT,
    "lastUsedStep" INTEGER,

    CONSTRAINT "staff_totps_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "staff_recovery_codes" (
    "userId" TEXT NOT NULL,
    "hash" TEXT NOT NULL,

    CONSTRAINT "staff_recovery_codes_pkey" PRIMARY KEY ("userId","hash")
);

-- CreateTable
CREATE TABLE "staff_mfa_failures" (
    "id" BIGSERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "at" BIGINT NOT NULL,

    CONSTRAINT "staff_mfa_failures_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "staff_sessions_userId_idx" ON "staff_sessions"("userId");

-- CreateIndex
CREATE INDEX "staff_sessions_expiresAt_idx" ON "staff_sessions"("expiresAt");

-- CreateIndex
CREATE INDEX "staff_mfa_failures_userId_at_idx" ON "staff_mfa_failures"("userId", "at");

-- AddForeignKey
ALTER TABLE "staff_credentials" ADD CONSTRAINT "staff_credentials_staffUserId_fkey" FOREIGN KEY ("staffUserId") REFERENCES "staff_users"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Integrity rules Prisma cannot express (proved in test/database.e2e-spec.ts)
ALTER TABLE "staff_sessions" ADD CONSTRAINT "staff_sessions_mfa_check" CHECK ("mfa" IN ('pending', 'verified'));
ALTER TABLE "staff_credentials" ADD CONSTRAINT "staff_credentials_failed_attempts_check" CHECK ("failedAttempts" >= 0);
