-- The website's Umrah departures, Umrah levels and tours are edited in the Staff Portal and read from these tables.
-- A departure card shows its level (the package), date, length (from the return date), seats left, the distance of its Makkah hotel
-- and what it includes; a tour card shows its photo (with the point that must stay visible), length, title and text.

-- CreateEnum
CREATE TYPE "PackageInclude" AS ENUM ('visa', 'flights', 'hotels', 'transport', 'guide');

-- Packages: the order on the website, and the focus point of the photo of a tour
ALTER TABLE "packages" ADD COLUMN "position" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "packages" ADD COLUMN "focusX" INTEGER NOT NULL DEFAULT 50;
ALTER TABLE "packages" ADD COLUMN "focusY" INTEGER NOT NULL DEFAULT 50;

-- Departures: the hotel distance and what is included
ALTER TABLE "departures" ADD COLUMN "hotelDistanceM" INTEGER;
ALTER TABLE "departures" ADD COLUMN "includes" "PackageInclude"[] DEFAULT ARRAY[]::"PackageInclude"[];

-- The other places of the tours page (the owner's list, names of places in Latin letters); the existing row gets it too
ALTER TABLE "site_settings" ADD COLUMN "tourPlaces" JSONB NOT NULL DEFAULT '[]';
UPDATE "site_settings" SET "tourPlaces" = '["Dinsho", "Wendo", "Hawassa", "Beynuna Village", "Doho Lodge", "Arba Minch", "Sannate", "Qondodo", "Asgori", "Wenchi", "Langano", "Bishoftu", "Nejashi Mosque"]'::jsonb WHERE "tourPlaces" = '[]'::jsonb;

-- The database refuses nonsense on its own (Prisma cannot express CHECK constraints; the tests prove these)
ALTER TABLE "packages" ADD CONSTRAINT "packages_focus_check" CHECK ("focusX" BETWEEN 0 AND 100 AND "focusY" BETWEEN 0 AND 100);
ALTER TABLE "departures" ADD CONSTRAINT "departures_hotel_distance_check" CHECK ("hotelDistanceM" IS NULL OR "hotelDistanceM" BETWEEN 0 AND 50000);
ALTER TABLE "departures" ADD CONSTRAINT "departures_return_after_departure_check" CHECK ("returnDate" IS NULL OR "returnDate" >= "departureDate");
