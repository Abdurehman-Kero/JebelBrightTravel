-- CreateEnum
CREATE TYPE "GalleryCategory" AS ENUM ('umrah', 'hajj', 'tours', 'hotels', 'travelers', 'team');

-- CreateEnum
CREATE TYPE "VideoCategory" AS ENUM ('umrah', 'hajj', 'tours', 'story');

-- AlterTable
ALTER TABLE "testimonials" ADD COLUMN     "coverId" UUID,
ADD COLUMN     "detail" JSONB,
ADD COLUMN     "duration" TEXT,
ADD COLUMN     "youtubeId" TEXT;

-- CreateTable
CREATE TABLE "gallery_items" (
    "id" UUID NOT NULL,
    "mediaId" UUID NOT NULL,
    "category" "GalleryCategory" NOT NULL,
    "serviceKey" "ServiceKey",
    "focusX" INTEGER NOT NULL DEFAULT 50,
    "focusY" INTEGER NOT NULL DEFAULT 50,
    "caption" JSONB NOT NULL,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "position" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "gallery_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "videos" (
    "id" UUID NOT NULL,
    "youtubeId" TEXT NOT NULL,
    "category" "VideoCategory" NOT NULL,
    "duration" TEXT,
    "title" JSONB NOT NULL,
    "coverId" UUID,
    "position" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "videos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "gallery_items_published_position_idx" ON "gallery_items"("published", "position");

-- CreateIndex
CREATE INDEX "videos_published_position_idx" ON "videos"("published", "position");

-- AddForeignKey
ALTER TABLE "gallery_items" ADD CONSTRAINT "gallery_items_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "media_assets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "videos" ADD CONSTRAINT "videos_coverId_fkey" FOREIGN KEY ("coverId") REFERENCES "media_assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "testimonials" ADD CONSTRAINT "testimonials_coverId_fkey" FOREIGN KEY ("coverId") REFERENCES "media_assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- Both the CEO and staff keep the website's content up to date, so new staff get the "website" area by default
-- (the CEO can switch it off per person). People added before this change get it too.
ALTER TABLE "staff_users" ALTER COLUMN "areas" SET DEFAULT ARRAY['customers', 'umrah_hajj', 'website']::"StaffArea"[];
UPDATE "staff_users" SET "areas" = array_append("areas", 'website') WHERE "role" = 'staff' AND NOT ('website' = ANY ("areas"));
