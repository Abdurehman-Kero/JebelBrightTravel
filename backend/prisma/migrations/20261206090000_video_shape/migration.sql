-- A video is either wide (made for large screens) or upright (made for phones); the website's player takes that shape.
-- The videos already saved stay wide, except TikTok ones, which are upright. Staff change any other upright video in the portal.

-- CreateEnum
CREATE TYPE "VideoShape" AS ENUM ('wide', 'phone');

-- AlterTable
ALTER TABLE "videos" ADD COLUMN "shape" "VideoShape" NOT NULL DEFAULT 'wide';
ALTER TABLE "testimonials" ADD COLUMN "videoShape" "VideoShape" NOT NULL DEFAULT 'wide';

UPDATE "videos" SET "shape" = 'phone' WHERE "provider" = 'tiktok';
UPDATE "testimonials" SET "videoShape" = 'phone' WHERE "videoProvider" = 'tiktok';
