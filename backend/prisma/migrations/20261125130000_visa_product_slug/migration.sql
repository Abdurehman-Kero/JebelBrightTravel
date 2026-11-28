-- DropIndex
DROP INDEX "visa_products_country_kind_key";

-- AlterTable
ALTER TABLE "visa_products" ADD COLUMN     "slug" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "visa_products_slug_key" ON "visa_products"("slug");

-- CreateIndex
CREATE INDEX "visa_products_country_kind_idx" ON "visa_products"("country", "kind");
