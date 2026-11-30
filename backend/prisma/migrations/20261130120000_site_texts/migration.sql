-- The texts of the public website that staff edit in the Staff Portal (Website > Page texts): the home page's About, "why us" and
-- "how it works", the About page and the three legal pages. `key` is the text's place in the website's dictionaries, `value` the text
-- in every language ({ "en": "...", "om": "..." }). A key without a row shows the website's built-in wording.

-- CreateTable
CREATE TABLE "site_texts" (
    "key" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "site_texts_pkey" PRIMARY KEY ("key")
);

-- The value is an object with English text (a legal page that has no text yet has no row at all).
ALTER TABLE "site_texts" ADD CONSTRAINT "site_texts_value_check" CHECK (jsonb_typeof("value") = 'object' AND length(btrim(COALESCE("value"->>'en', ''))) > 0);
