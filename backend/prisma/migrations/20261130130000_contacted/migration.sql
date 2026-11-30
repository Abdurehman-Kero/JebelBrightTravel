-- A request is answered by contacting the customer (a call, WhatsApp or Telegram); staff tick it off here so the CEO can see it was done.
CREATE TYPE "ContactVia" AS ENUM ('call', 'whatsapp', 'telegram', 'other');

ALTER TABLE "bookings"
  ADD COLUMN "contactedAt" TIMESTAMPTZ(3),
  ADD COLUMN "contactedVia" "ContactVia",
  ADD COLUMN "contactedById" UUID;

ALTER TABLE "bookings" ADD CONSTRAINT "bookings_contactedById_fkey" FOREIGN KEY ("contactedById") REFERENCES "staff_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- When and how go together: both set, or neither.
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_contacted_check" CHECK (("contactedAt" IS NULL) = ("contactedVia" IS NULL));
