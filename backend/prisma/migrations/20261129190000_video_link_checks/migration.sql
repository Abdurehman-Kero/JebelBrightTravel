-- The two CHECK constraints added by `video_links` let a missing id or address through: in SQL a CHECK fails only when its condition is
-- false, and `NULL ~ 'pattern'` is not false, it is unknown. They are rewritten so that a YouTube or TikTok video without its id,
-- and a story with a video provider but no address, are refused too (the tests prove each case).

ALTER TABLE "videos" DROP CONSTRAINT "videos_link_check";
ALTER TABLE "videos" ADD CONSTRAINT "videos_link_check" CHECK (
  "url" ~ '^https://'
  AND (
    ("provider" = 'youtube' AND "externalId" IS NOT NULL AND "externalId" ~ '^[A-Za-z0-9_-]{11}$')
    OR ("provider" = 'tiktok' AND "externalId" IS NOT NULL AND "externalId" ~ '^[0-9]{8,25}$')
    OR ("provider" = 'link' AND "externalId" IS NULL)
  )
);

ALTER TABLE "testimonials" DROP CONSTRAINT "testimonials_video_check";
ALTER TABLE "testimonials" ADD CONSTRAINT "testimonials_video_check" CHECK (
  ("videoProvider" IS NULL AND "videoId" IS NULL AND "videoUrl" IS NULL)
  OR (
    "videoProvider" IS NOT NULL
    AND "videoUrl" IS NOT NULL
    AND "videoUrl" ~ '^https://'
    AND (
      ("videoProvider" = 'youtube' AND "videoId" IS NOT NULL AND "videoId" ~ '^[A-Za-z0-9_-]{11}$')
      OR ("videoProvider" = 'tiktok' AND "videoId" IS NOT NULL AND "videoId" ~ '^[0-9]{8,25}$')
      OR ("videoProvider" = 'link' AND "videoId" IS NULL)
    )
  )
);
