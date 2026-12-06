-- Chat actions: edit ("edited"), delete for me (each side hides its own copy), pin, forward.
ALTER TABLE "chat_messages" ADD COLUMN "editedAt" TIMESTAMPTZ(3),
ADD COLUMN "hiddenBySender" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "hiddenByRecipient" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "pinnedAt" TIMESTAMPTZ(3),
ADD COLUMN "forwardedFrom" TEXT;
