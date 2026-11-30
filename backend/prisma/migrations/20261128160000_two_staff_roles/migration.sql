-- Staff roles: two kinds only (decision D12). The CEO account is "admin"; every other role (manager, sales, finance, ...)
-- becomes "staff". An administrator can promote a person again afterwards.

-- CreateEnum
CREATE TYPE "StaffRole_new" AS ENUM ('admin', 'staff');

-- AlterTable
ALTER TABLE "staff_users" ADD COLUMN "role" "StaffRole_new" NOT NULL DEFAULT 'staff';

-- Keep the administrators.
UPDATE "staff_users" SET "role" = 'admin' WHERE 'admin' = ANY ("roles");

-- AlterTable
ALTER TABLE "staff_users" DROP COLUMN "roles";

-- DropEnum
DROP TYPE "StaffRole";
ALTER TYPE "StaffRole_new" RENAME TO "StaffRole";
