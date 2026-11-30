-- CreateEnum
CREATE TYPE "StaffArea" AS ENUM ('customers', 'umrah_hajj', 'payments', 'website', 'reports');

-- AlterTable
ALTER TABLE "staff_users" ADD COLUMN     "areas" "StaffArea"[] DEFAULT ARRAY['customers', 'umrah_hajj']::"StaffArea"[];

-- CreateTable
CREATE TABLE "staff_invites" (
    "id" UUID NOT NULL,
    "staffUserId" UUID NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMPTZ(3) NOT NULL,
    "usedAt" TIMESTAMPTZ(3),
    "createdById" UUID,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "staff_invites_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "staff_invites_tokenHash_key" ON "staff_invites"("tokenHash");

-- CreateIndex
CREATE INDEX "staff_invites_staffUserId_idx" ON "staff_invites"("staffUserId");

-- AddForeignKey
ALTER TABLE "staff_invites" ADD CONSTRAINT "staff_invites_staffUserId_fkey" FOREIGN KEY ("staffUserId") REFERENCES "staff_users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

