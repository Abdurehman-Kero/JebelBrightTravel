-- Files and voice notes in the Chat: the file itself is in the private storage, the message keeps its key, name, type and size.
ALTER TABLE "chat_messages"
  ADD COLUMN "attachmentKey" TEXT,
  ADD COLUMN "attachmentKind" TEXT,
  ADD COLUMN "attachmentName" TEXT,
  ADD COLUMN "attachmentMime" TEXT,
  ADD COLUMN "attachmentSize" INTEGER,
  ADD COLUMN "attachmentSeconds" INTEGER;

-- A message is text (1 to 2000 characters) or carries a file (its caption may then be empty).
ALTER TABLE "chat_messages" DROP CONSTRAINT "chat_messages_body_length";
ALTER TABLE "chat_messages" ADD CONSTRAINT "chat_messages_body_length" CHECK (
  char_length("body") <= 2000 AND (char_length("body") >= 1 OR "attachmentKey" IS NOT NULL)
);
ALTER TABLE "chat_messages" ADD CONSTRAINT "chat_messages_attachment_kind" CHECK (
  ("attachmentKey" IS NULL AND "attachmentKind" IS NULL) OR ("attachmentKey" IS NOT NULL AND "attachmentKind" IN ('file', 'voice') AND "attachmentName" IS NOT NULL AND "attachmentMime" IS NOT NULL AND "attachmentSize" > 0)
);
