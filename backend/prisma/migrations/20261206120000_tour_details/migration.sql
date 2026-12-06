-- The domestic tour packages get a page of their own: where the place is, the trip's label and filter group, nights, rating,
-- the full description, why to choose it and the photo's credit. Existing packages keep everything they have.

-- CreateEnum
CREATE TYPE "TourTheme" AS ENUM ('nature', 'wildlife', 'culture', 'relax');

-- AlterTable
ALTER TABLE "packages"
  ADD COLUMN "location" JSONB,
  ADD COLUMN "category" JSONB,
  ADD COLUMN "theme" "TourTheme",
  ADD COLUMN "nights" INTEGER,
  ADD COLUMN "ratingTenths" INTEGER,
  ADD COLUMN "details" JSONB,
  ADD COLUMN "highlight" JSONB,
  ADD COLUMN "photoCredit" TEXT;
