-- CreateTable
CREATE TABLE "staff_activity_days" (
    "staffUserId" UUID NOT NULL,
    "day" DATE NOT NULL,
    "activeSeconds" INTEGER NOT NULL DEFAULT 0,
    "lastSeenAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "staff_activity_days_pkey" PRIMARY KEY ("staffUserId","day")
);

-- AddForeignKey
ALTER TABLE "staff_activity_days" ADD CONSTRAINT "staff_activity_days_staffUserId_fkey" FOREIGN KEY ("staffUserId") REFERENCES "staff_users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
