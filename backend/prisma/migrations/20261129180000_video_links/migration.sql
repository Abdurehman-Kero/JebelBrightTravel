-- Trip videos and traveler stories can point at TikTok, and at any other website, not only at YouTube.
-- A `youtube` or `tiktok` video plays on our pages (only the platform's id is kept); a `link` opens its own website.
-- Every video keeps its address, so it can always be opened where it lives. Nothing is lost: the YouTube ids that are already
-- saved become the platform's id, and their addresses are built from them.

-- CreateEnum
CREATE TYPE "VideoProvider" AS ENUM ('youtube', 'tiktok', 'link');

-- Trip videos
ALTER TABLE "videos" ADD COLUMN "provider" "VideoProvider" NOT NULL DEFAULT 'youtube';
ALTER TABLE "videos" ADD COLUMN "url" TEXT;
ALTER TABLE "videos" RENAME COLUMN "youtubeId" TO "externalId";
ALTER TABLE "videos" ALTER COLUMN "externalId" DROP NOT NULL;
UPDATE "videos" SET "url" = 'https://www.youtube.com/watch?v=' || "externalId";
ALTER TABLE "videos" ALTER COLUMN "url" SET NOT NULL;

-- Traveler stories (the video is optional: all three columns are empty for a story without one)
ALTER TABLE "testimonials" ADD COLUMN "videoProvider" "VideoProvider";
ALTER TABLE "testimonials" ADD COLUMN "videoUrl" TEXT;
ALTER TABLE "testimonials" RENAME COLUMN "youtubeId" TO "videoId";
UPDATE "testimonials" SET "videoProvider" = 'youtube', "videoUrl" = 'https://www.youtube.com/watch?v=' || "videoId" WHERE "videoId" IS NOT NULL;

-- The database refuses a video whose provider and id do not agree (Prisma cannot express CHECK constraints; the tests prove these).
ALTER TABLE "videos" ADD CONSTRAINT "videos_link_check" CHECK (
  "url" ~ '^https://'
  AND (
    ("provider" = 'youtube' AND "externalId" ~ '^[A-Za-z0-9_-]{11}$')
    OR ("provider" = 'tiktok' AND "externalId" ~ '^[0-9]{8,25}$')
    OR ("provider" = 'link' AND "externalId" IS NULL)
  )
);

ALTER TABLE "testimonials" ADD CONSTRAINT "testimonials_video_check" CHECK (
  ("videoProvider" IS NULL AND "videoId" IS NULL AND "videoUrl" IS NULL)
  OR (
    "videoProvider" IS NOT NULL
    AND "videoUrl" ~ '^https://'
    AND (
      ("videoProvider" = 'youtube' AND "videoId" ~ '^[A-Za-z0-9_-]{11}$')
      OR ("videoProvider" = 'tiktok' AND "videoId" ~ '^[0-9]{8,25}$')
      OR ("videoProvider" = 'link' AND "videoId" IS NULL)
    )
  )
);
