-- CreateEnum
CREATE TYPE "Language" AS ENUM ('en', 'om', 'am', 'ar', 'so', 'ti');

-- CreateEnum
CREATE TYPE "StaffLanguage" AS ENUM ('en', 'om', 'am', 'ar');

-- CreateEnum
CREATE TYPE "StaffRole" AS ENUM ('admin', 'manager', 'sales', 'ticketing', 'visa', 'coordinator', 'finance', 'content');

-- CreateEnum
CREATE TYPE "ContactSource" AS ENUM ('web', 'phone', 'telegram', 'whatsapp', 'office', 'referral');

-- CreateEnum
CREATE TYPE "Gender" AS ENUM ('male', 'female');

-- CreateEnum
CREATE TYPE "ServiceKey" AS ENUM ('umrah', 'hajj', 'visa', 'flight', 'tour', 'hotel', 'transport');

-- CreateEnum
CREATE TYPE "SaleMode" AS ENUM ('package', 'preregistration', 'application', 'price_request', 'enquiry');

-- CreateEnum
CREATE TYPE "PublishStatus" AS ENUM ('draft', 'published', 'archived');

-- CreateEnum
CREATE TYPE "DepartureStatus" AS ENUM ('open', 'few_seats', 'full', 'closed');

-- CreateEnum
CREATE TYPE "RoomType" AS ENUM ('quad', 'triple', 'double', 'single');

-- CreateEnum
CREATE TYPE "PassengerKind" AS ENUM ('adult', 'child', 'infant');

-- CreateEnum
CREATE TYPE "BookingStage" AS ENUM ('new_request', 'price_sent', 'pending_payment', 'confirmed', 'in_progress', 'ready_to_travel', 'traveling', 'completed', 'lost', 'cancelled');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('unpaid', 'partly_paid', 'paid', 'refund_pending', 'refunded');

-- CreateEnum
CREATE TYPE "LostReason" AS ENUM ('price_too_high', 'chose_other_agency', 'changed_plans', 'no_answer', 'other');

-- CreateEnum
CREATE TYPE "DocumentsState" AS ENUM ('missing', 'received', 'verified');

-- CreateEnum
CREATE TYPE "VisaState" AS ENUM ('not_needed', 'preparing', 'submitted', 'approved', 'rejected');

-- CreateEnum
CREATE TYPE "TicketState" AS ENUM ('not_needed', 'pending', 'issued');

-- CreateEnum
CREATE TYPE "QuoteStatus" AS ENUM ('draft', 'sent', 'accepted', 'expired', 'declined');

-- CreateEnum
CREATE TYPE "AcceptedVia" AS ENUM ('tracking_page', 'phone', 'office');

-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('bank_transfer', 'mobile_money', 'cash', 'online');

-- CreateEnum
CREATE TYPE "PaymentRecordStatus" AS ENUM ('submitted', 'verified', 'rejected');

-- CreateEnum
CREATE TYPE "RefundStatus" AS ENUM ('requested', 'approved', 'processed', 'rejected');

-- CreateEnum
CREATE TYPE "TimelineType" AS ENUM ('created', 'stage_change', 'note', 'call', 'message', 'file', 'quote', 'payment', 'assignment');

-- CreateEnum
CREATE TYPE "DocumentType" AS ENUM ('passport', 'photo', 'vaccination', 'visa', 'ticket', 'receipt', 'voucher', 'other');

-- CreateEnum
CREATE TYPE "DocumentStatus" AS ENUM ('received', 'verified', 'rejected');

-- CreateEnum
CREATE TYPE "VisaApplicationStatus" AS ENUM ('preparing', 'submitted', 'approved', 'rejected');

-- CreateEnum
CREATE TYPE "TicketStatus" AS ENUM ('issued', 'voided', 'refunded');

-- CreateEnum
CREATE TYPE "VoucherType" AS ENUM ('hotel', 'transport', 'tour');

-- CreateEnum
CREATE TYPE "SupplierKind" AS ENUM ('hotel', 'airline', 'transport', 'visa_agent', 'other');

-- CreateEnum
CREATE TYPE "EnquiryStatus" AS ENUM ('received', 'handled', 'closed');

-- CreateEnum
CREATE TYPE "NotificationChannel" AS ENUM ('sms', 'email', 'telegram');

-- CreateEnum
CREATE TYPE "NotificationStatus" AS ENUM ('queued', 'sent', 'failed');

-- CreateTable
CREATE TABLE "staff_users" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "roles" "StaffRole"[],
    "language" "StaffLanguage" NOT NULL DEFAULT 'en',
    "twoStepEnabled" BOOLEAN NOT NULL DEFAULT false,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "lastLoginAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "staff_users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "customers" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT,
    "language" "Language" NOT NULL DEFAULT 'en',
    "city" TEXT,
    "country" TEXT,
    "source" "ContactSource" NOT NULL DEFAULT 'web',
    "consentAt" TIMESTAMPTZ(3),
    "notes" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "customers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "travelers" (
    "id" UUID NOT NULL,
    "customerId" UUID,
    "fullName" TEXT NOT NULL,
    "gender" "Gender",
    "dateOfBirth" DATE,
    "nationality" TEXT,
    "passportNumber" TEXT,
    "passportExpiry" DATE,
    "relation" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "travelers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "services" (
    "id" UUID NOT NULL,
    "key" "ServiceKey" NOT NULL,
    "saleMode" "SaleMode" NOT NULL,
    "title" JSONB NOT NULL,
    "summary" JSONB NOT NULL,
    "documentChecklist" JSONB NOT NULL DEFAULT '[]',
    "defaultFeeSantim" BIGINT NOT NULL DEFAULT 0,
    "quoteValidityHours" INTEGER NOT NULL DEFAULT 48,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "position" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "services_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "packages" (
    "id" UUID NOT NULL,
    "serviceKey" "ServiceKey" NOT NULL,
    "slug" TEXT NOT NULL,
    "title" JSONB NOT NULL,
    "summary" JSONB NOT NULL,
    "itinerary" JSONB NOT NULL DEFAULT '[]',
    "lengthDays" INTEGER,
    "inclusions" JSONB NOT NULL DEFAULT '[]',
    "exclusions" JSONB NOT NULL DEFAULT '[]',
    "hotels" JSONB NOT NULL DEFAULT '[]',
    "depositRule" JSONB,
    "holdHours" INTEGER NOT NULL DEFAULT 48,
    "status" "PublishStatus" NOT NULL DEFAULT 'draft',
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "publishedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "packages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "departures" (
    "id" UUID NOT NULL,
    "packageId" UUID NOT NULL,
    "departureDate" DATE NOT NULL,
    "returnDate" DATE,
    "capacity" INTEGER NOT NULL,
    "seatsHeld" INTEGER NOT NULL DEFAULT 0,
    "seatsSold" INTEGER NOT NULL DEFAULT 0,
    "bookingDeadline" DATE,
    "status" "DepartureStatus" NOT NULL DEFAULT 'open',
    "flightDetails" JSONB,
    "groupLeaderName" TEXT,
    "groupLeaderPhone" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "departures_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "price_options" (
    "id" UUID NOT NULL,
    "packageId" UUID,
    "departureId" UUID,
    "roomType" "RoomType",
    "adultSantim" BIGINT NOT NULL,
    "childSantim" BIGINT,
    "infantSantim" BIGINT,
    "currency" TEXT NOT NULL DEFAULT 'ETB',
    "note" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "price_options_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "visa_products" (
    "id" UUID NOT NULL,
    "country" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "title" JSONB NOT NULL,
    "summary" JSONB NOT NULL,
    "stayDays" INTEGER,
    "processingDays" INTEGER,
    "internalPriceSantim" BIGINT,
    "checklist" JSONB NOT NULL DEFAULT '[]',
    "active" BOOLEAN NOT NULL DEFAULT true,
    "position" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "visa_products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bookings" (
    "id" UUID NOT NULL,
    "reference" TEXT NOT NULL,
    "serviceKey" "ServiceKey" NOT NULL,
    "saleMode" "SaleMode" NOT NULL,
    "customerId" UUID NOT NULL,
    "stage" "BookingStage" NOT NULL DEFAULT 'new_request',
    "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'unpaid',
    "totalSantim" BIGINT,
    "depositSantim" BIGINT,
    "depositDueAt" TIMESTAMPTZ(3),
    "balanceDueOn" DATE,
    "packageId" UUID,
    "departureId" UUID,
    "details" JSONB NOT NULL DEFAULT '{}',
    "assigneeId" UUID,
    "source" "ContactSource" NOT NULL DEFAULT 'web',
    "language" "Language" NOT NULL DEFAULT 'en',
    "requestReceivedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "priceSentAt" TIMESTAMPTZ(3),
    "lostReason" "LostReason",
    "cancelReason" TEXT,
    "closedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "bookings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "booking_travelers" (
    "id" UUID NOT NULL,
    "bookingId" UUID NOT NULL,
    "travelerId" UUID NOT NULL,
    "kind" "PassengerKind" NOT NULL DEFAULT 'adult',
    "roomType" "RoomType",
    "priceSantim" BIGINT,
    "documentsState" "DocumentsState" NOT NULL DEFAULT 'missing',
    "visaState" "VisaState" NOT NULL DEFAULT 'not_needed',
    "ticketState" "TicketState" NOT NULL DEFAULT 'not_needed',
    "roomId" UUID,
    "checklist" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "booking_travelers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quotes" (
    "id" UUID NOT NULL,
    "bookingId" UUID NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "lines" JSONB NOT NULL DEFAULT '[]',
    "totalSantim" BIGINT NOT NULL,
    "depositSantim" BIGINT,
    "validUntil" TIMESTAMPTZ(3) NOT NULL,
    "status" "QuoteStatus" NOT NULL DEFAULT 'draft',
    "sentAt" TIMESTAMPTZ(3),
    "sentById" UUID,
    "acceptedAt" TIMESTAMPTZ(3),
    "acceptedVia" "AcceptedVia",
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "quotes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments" (
    "id" UUID NOT NULL,
    "bookingId" UUID NOT NULL,
    "amountSantim" BIGINT NOT NULL,
    "method" "PaymentMethod" NOT NULL,
    "channel" TEXT,
    "payerName" TEXT,
    "transactionRef" TEXT,
    "receiptId" UUID,
    "status" "PaymentRecordStatus" NOT NULL DEFAULT 'submitted',
    "recordedById" UUID,
    "verifiedById" UUID,
    "verifiedAt" TIMESTAMPTZ(3),
    "rejectReason" TEXT,
    "paidAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "refunds" (
    "id" UUID NOT NULL,
    "bookingId" UUID NOT NULL,
    "paymentId" UUID,
    "amountSantim" BIGINT NOT NULL,
    "reason" TEXT NOT NULL,
    "status" "RefundStatus" NOT NULL DEFAULT 'requested',
    "requestedById" UUID,
    "approvedById" UUID,
    "processedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "refunds_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "timeline_events" (
    "id" UUID NOT NULL,
    "bookingId" UUID NOT NULL,
    "type" "TimelineType" NOT NULL,
    "visibleToCustomer" BOOLEAN NOT NULL DEFAULT false,
    "actorId" UUID,
    "text" TEXT,
    "data" JSONB,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "timeline_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "documents" (
    "id" UUID NOT NULL,
    "travelerId" UUID,
    "bookingId" UUID,
    "customerId" UUID,
    "type" "DocumentType" NOT NULL,
    "fileKey" TEXT NOT NULL,
    "originalName" TEXT,
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "status" "DocumentStatus" NOT NULL DEFAULT 'received',
    "rejectReason" TEXT,
    "expiresOn" DATE,
    "uploadedById" UUID,
    "uploadedByCustomer" BOOLEAN NOT NULL DEFAULT false,
    "verifiedById" UUID,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "visa_applications" (
    "id" UUID NOT NULL,
    "bookingTravelerId" UUID NOT NULL,
    "productId" UUID,
    "status" "VisaApplicationStatus" NOT NULL DEFAULT 'preparing',
    "submittedOn" DATE,
    "decidedOn" DATE,
    "visaNumber" TEXT,
    "fileId" UUID,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "visa_applications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flight_tickets" (
    "id" UUID NOT NULL,
    "bookingTravelerId" UUID NOT NULL,
    "airline" TEXT NOT NULL,
    "pnr" TEXT NOT NULL,
    "ticketNumber" TEXT,
    "segments" JSONB NOT NULL DEFAULT '[]',
    "fareSantim" BIGINT,
    "feeSantim" BIGINT,
    "fileId" UUID,
    "status" "TicketStatus" NOT NULL DEFAULT 'issued',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "flight_tickets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "suppliers" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "kind" "SupplierKind" NOT NULL,
    "contacts" JSONB NOT NULL DEFAULT '[]',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "suppliers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vouchers" (
    "id" UUID NOT NULL,
    "bookingId" UUID NOT NULL,
    "type" "VoucherType" NOT NULL,
    "supplierId" UUID,
    "confirmationNumber" TEXT,
    "fromDate" DATE,
    "toDate" DATE,
    "fileId" UUID,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "vouchers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "groups" (
    "id" UUID NOT NULL,
    "departureId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "leaderName" TEXT,
    "leaderPhone" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "groups_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "room_assignments" (
    "id" UUID NOT NULL,
    "groupId" UUID NOT NULL,
    "city" TEXT,
    "hotel" TEXT,
    "roomType" "RoomType" NOT NULL,
    "roomNumber" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "room_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "media_assets" (
    "id" UUID NOT NULL,
    "fileKey" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "width" INTEGER,
    "height" INTEGER,
    "sizeBytes" INTEGER NOT NULL,
    "alt" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "media_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "package_media" (
    "packageId" UUID NOT NULL,
    "mediaId" UUID NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "package_media_pkey" PRIMARY KEY ("packageId","mediaId")
);

-- CreateTable
CREATE TABLE "pages" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "title" JSONB NOT NULL,
    "blocks" JSONB NOT NULL DEFAULT '[]',
    "seo" JSONB,
    "status" "PublishStatus" NOT NULL DEFAULT 'draft',
    "publishedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "pages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "home_sections" (
    "id" UUID NOT NULL,
    "key" TEXT NOT NULL,
    "content" JSONB NOT NULL DEFAULT '{}',
    "position" INTEGER NOT NULL DEFAULT 0,
    "status" "PublishStatus" NOT NULL DEFAULT 'draft',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "home_sections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "offers" (
    "id" UUID NOT NULL,
    "serviceKey" "ServiceKey",
    "title" JSONB NOT NULL,
    "text" JSONB NOT NULL DEFAULT '{}',
    "imageId" UUID,
    "linkUrl" TEXT,
    "startsAt" TIMESTAMPTZ(3) NOT NULL,
    "endsAt" TIMESTAMPTZ(3) NOT NULL,
    "terms" JSONB,
    "status" "PublishStatus" NOT NULL DEFAULT 'draft',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "offers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "faqs" (
    "id" UUID NOT NULL,
    "serviceKey" "ServiceKey",
    "question" JSONB NOT NULL,
    "answer" JSONB NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "faqs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "testimonials" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "serviceKey" "ServiceKey",
    "text" JSONB NOT NULL,
    "consentGiven" BOOLEAN NOT NULL DEFAULT false,
    "position" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "testimonials_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "site_settings" (
    "id" TEXT NOT NULL DEFAULT 'site',
    "phones" JSONB NOT NULL DEFAULT '[]',
    "emails" JSONB NOT NULL DEFAULT '[]',
    "address" JSONB NOT NULL DEFAULT '{}',
    "mapUrl" TEXT,
    "hours" JSONB NOT NULL DEFAULT '{}',
    "socials" JSONB NOT NULL DEFAULT '{}',
    "paymentAccounts" JSONB NOT NULL DEFAULT '[]',
    "licenseNumber" TEXT,
    "defaultLanguage" "Language" NOT NULL DEFAULT 'en',
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "site_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "enquiries" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "serviceKey" "ServiceKey",
    "message" TEXT,
    "language" "Language" NOT NULL DEFAULT 'en',
    "status" "EnquiryStatus" NOT NULL DEFAULT 'received',
    "assigneeId" UUID,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "enquiries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" UUID NOT NULL,
    "channel" "NotificationChannel" NOT NULL,
    "recipient" TEXT NOT NULL,
    "template" TEXT NOT NULL,
    "bookingId" UUID,
    "payload" JSONB NOT NULL DEFAULT '{}',
    "status" "NotificationStatus" NOT NULL DEFAULT 'queued',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "nextAttemptAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "providerId" TEXT,
    "error" TEXT,
    "sentAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" UUID NOT NULL,
    "actorId" UUID,
    "action" TEXT NOT NULL,
    "entity" TEXT NOT NULL,
    "entityId" TEXT,
    "summary" JSONB,
    "ip" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "staff_users_email_key" ON "staff_users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "customers_phone_key" ON "customers"("phone");

-- CreateIndex
CREATE INDEX "travelers_customerId_idx" ON "travelers"("customerId");

-- CreateIndex
CREATE INDEX "travelers_passportNumber_idx" ON "travelers"("passportNumber");

-- CreateIndex
CREATE UNIQUE INDEX "services_key_key" ON "services"("key");

-- CreateIndex
CREATE UNIQUE INDEX "packages_slug_key" ON "packages"("slug");

-- CreateIndex
CREATE INDEX "packages_serviceKey_status_idx" ON "packages"("serviceKey", "status");

-- CreateIndex
CREATE INDEX "departures_packageId_departureDate_idx" ON "departures"("packageId", "departureDate");

-- CreateIndex
CREATE INDEX "departures_departureDate_status_idx" ON "departures"("departureDate", "status");

-- CreateIndex
CREATE INDEX "price_options_packageId_idx" ON "price_options"("packageId");

-- CreateIndex
CREATE INDEX "price_options_departureId_idx" ON "price_options"("departureId");

-- CreateIndex
CREATE UNIQUE INDEX "visa_products_country_kind_key" ON "visa_products"("country", "kind");

-- CreateIndex
CREATE UNIQUE INDEX "bookings_reference_key" ON "bookings"("reference");

-- CreateIndex
CREATE INDEX "bookings_stage_requestReceivedAt_idx" ON "bookings"("stage", "requestReceivedAt");

-- CreateIndex
CREATE INDEX "bookings_assigneeId_stage_idx" ON "bookings"("assigneeId", "stage");

-- CreateIndex
CREATE INDEX "bookings_serviceKey_stage_idx" ON "bookings"("serviceKey", "stage");

-- CreateIndex
CREATE INDEX "bookings_customerId_idx" ON "bookings"("customerId");

-- CreateIndex
CREATE INDEX "bookings_departureId_idx" ON "bookings"("departureId");

-- CreateIndex
CREATE INDEX "booking_travelers_travelerId_idx" ON "booking_travelers"("travelerId");

-- CreateIndex
CREATE UNIQUE INDEX "booking_travelers_bookingId_travelerId_key" ON "booking_travelers"("bookingId", "travelerId");

-- CreateIndex
CREATE UNIQUE INDEX "quotes_bookingId_version_key" ON "quotes"("bookingId", "version");

-- CreateIndex
CREATE UNIQUE INDEX "payments_receiptId_key" ON "payments"("receiptId");

-- CreateIndex
CREATE INDEX "payments_bookingId_idx" ON "payments"("bookingId");

-- CreateIndex
CREATE INDEX "payments_status_createdAt_idx" ON "payments"("status", "createdAt");

-- CreateIndex
CREATE INDEX "refunds_bookingId_idx" ON "refunds"("bookingId");

-- CreateIndex
CREATE INDEX "timeline_events_bookingId_createdAt_idx" ON "timeline_events"("bookingId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "documents_fileKey_key" ON "documents"("fileKey");

-- CreateIndex
CREATE INDEX "documents_bookingId_idx" ON "documents"("bookingId");

-- CreateIndex
CREATE INDEX "documents_travelerId_idx" ON "documents"("travelerId");

-- CreateIndex
CREATE INDEX "documents_customerId_idx" ON "documents"("customerId");

-- CreateIndex
CREATE INDEX "visa_applications_bookingTravelerId_idx" ON "visa_applications"("bookingTravelerId");

-- CreateIndex
CREATE INDEX "visa_applications_status_idx" ON "visa_applications"("status");

-- CreateIndex
CREATE INDEX "flight_tickets_bookingTravelerId_idx" ON "flight_tickets"("bookingTravelerId");

-- CreateIndex
CREATE INDEX "flight_tickets_pnr_idx" ON "flight_tickets"("pnr");

-- CreateIndex
CREATE INDEX "vouchers_bookingId_idx" ON "vouchers"("bookingId");

-- CreateIndex
CREATE INDEX "groups_departureId_idx" ON "groups"("departureId");

-- CreateIndex
CREATE INDEX "room_assignments_groupId_idx" ON "room_assignments"("groupId");

-- CreateIndex
CREATE UNIQUE INDEX "media_assets_fileKey_key" ON "media_assets"("fileKey");

-- CreateIndex
CREATE UNIQUE INDEX "pages_slug_key" ON "pages"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "home_sections_key_key" ON "home_sections"("key");

-- CreateIndex
CREATE INDEX "offers_status_startsAt_endsAt_idx" ON "offers"("status", "startsAt", "endsAt");

-- CreateIndex
CREATE INDEX "faqs_serviceKey_published_idx" ON "faqs"("serviceKey", "published");

-- CreateIndex
CREATE INDEX "enquiries_status_createdAt_idx" ON "enquiries"("status", "createdAt");

-- CreateIndex
CREATE INDEX "notifications_status_nextAttemptAt_idx" ON "notifications"("status", "nextAttemptAt");

-- CreateIndex
CREATE INDEX "notifications_bookingId_idx" ON "notifications"("bookingId");

-- CreateIndex
CREATE INDEX "audit_logs_entity_entityId_idx" ON "audit_logs"("entity", "entityId");

-- CreateIndex
CREATE INDEX "audit_logs_createdAt_idx" ON "audit_logs"("createdAt");

-- AddForeignKey
ALTER TABLE "travelers" ADD CONSTRAINT "travelers_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "packages" ADD CONSTRAINT "packages_serviceKey_fkey" FOREIGN KEY ("serviceKey") REFERENCES "services"("key") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "departures" ADD CONSTRAINT "departures_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "packages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "price_options" ADD CONSTRAINT "price_options_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "packages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "price_options" ADD CONSTRAINT "price_options_departureId_fkey" FOREIGN KEY ("departureId") REFERENCES "departures"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_serviceKey_fkey" FOREIGN KEY ("serviceKey") REFERENCES "services"("key") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "packages"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_departureId_fkey" FOREIGN KEY ("departureId") REFERENCES "departures"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_assigneeId_fkey" FOREIGN KEY ("assigneeId") REFERENCES "staff_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking_travelers" ADD CONSTRAINT "booking_travelers_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "bookings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking_travelers" ADD CONSTRAINT "booking_travelers_travelerId_fkey" FOREIGN KEY ("travelerId") REFERENCES "travelers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking_travelers" ADD CONSTRAINT "booking_travelers_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "room_assignments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quotes" ADD CONSTRAINT "quotes_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "bookings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quotes" ADD CONSTRAINT "quotes_sentById_fkey" FOREIGN KEY ("sentById") REFERENCES "staff_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "bookings"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_receiptId_fkey" FOREIGN KEY ("receiptId") REFERENCES "documents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_recordedById_fkey" FOREIGN KEY ("recordedById") REFERENCES "staff_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_verifiedById_fkey" FOREIGN KEY ("verifiedById") REFERENCES "staff_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "refunds" ADD CONSTRAINT "refunds_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "bookings"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "refunds" ADD CONSTRAINT "refunds_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "payments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "refunds" ADD CONSTRAINT "refunds_requestedById_fkey" FOREIGN KEY ("requestedById") REFERENCES "staff_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "refunds" ADD CONSTRAINT "refunds_approvedById_fkey" FOREIGN KEY ("approvedById") REFERENCES "staff_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "timeline_events" ADD CONSTRAINT "timeline_events_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "bookings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "timeline_events" ADD CONSTRAINT "timeline_events_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "staff_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_travelerId_fkey" FOREIGN KEY ("travelerId") REFERENCES "travelers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "bookings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_uploadedById_fkey" FOREIGN KEY ("uploadedById") REFERENCES "staff_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_verifiedById_fkey" FOREIGN KEY ("verifiedById") REFERENCES "staff_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "visa_applications" ADD CONSTRAINT "visa_applications_bookingTravelerId_fkey" FOREIGN KEY ("bookingTravelerId") REFERENCES "booking_travelers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "visa_applications" ADD CONSTRAINT "visa_applications_productId_fkey" FOREIGN KEY ("productId") REFERENCES "visa_products"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "visa_applications" ADD CONSTRAINT "visa_applications_fileId_fkey" FOREIGN KEY ("fileId") REFERENCES "documents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flight_tickets" ADD CONSTRAINT "flight_tickets_bookingTravelerId_fkey" FOREIGN KEY ("bookingTravelerId") REFERENCES "booking_travelers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flight_tickets" ADD CONSTRAINT "flight_tickets_fileId_fkey" FOREIGN KEY ("fileId") REFERENCES "documents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vouchers" ADD CONSTRAINT "vouchers_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "bookings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vouchers" ADD CONSTRAINT "vouchers_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "suppliers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vouchers" ADD CONSTRAINT "vouchers_fileId_fkey" FOREIGN KEY ("fileId") REFERENCES "documents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "groups" ADD CONSTRAINT "groups_departureId_fkey" FOREIGN KEY ("departureId") REFERENCES "departures"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "room_assignments" ADD CONSTRAINT "room_assignments_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "package_media" ADD CONSTRAINT "package_media_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "packages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "package_media" ADD CONSTRAINT "package_media_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "media_assets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "offers" ADD CONSTRAINT "offers_serviceKey_fkey" FOREIGN KEY ("serviceKey") REFERENCES "services"("key") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "offers" ADD CONSTRAINT "offers_imageId_fkey" FOREIGN KEY ("imageId") REFERENCES "media_assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "faqs" ADD CONSTRAINT "faqs_serviceKey_fkey" FOREIGN KEY ("serviceKey") REFERENCES "services"("key") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enquiries" ADD CONSTRAINT "enquiries_serviceKey_fkey" FOREIGN KEY ("serviceKey") REFERENCES "services"("key") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enquiries" ADD CONSTRAINT "enquiries_assigneeId_fkey" FOREIGN KEY ("assigneeId") REFERENCES "staff_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "staff_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- ─────────────────────────────────────────────────────────────────────────────
-- Integrity rules that Prisma cannot express, added by hand. The database refuses
-- bad data even if a bug in the API lets it through.
-- ─────────────────────────────────────────────────────────────────────────────

-- Phone numbers are stored in international format: a plus sign and 8 to 15 digits.
ALTER TABLE "customers" ADD CONSTRAINT "customers_phone_format" CHECK ("phone" ~ '^\+[0-9]{8,15}$');
ALTER TABLE "enquiries" ADD CONSTRAINT "enquiries_phone_format" CHECK ("phone" ~ '^\+[0-9]{8,15}$');

-- Booking reference: JB-YY-NNNNNN.
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_reference_format" CHECK ("reference" ~ '^JB-[0-9]{2}-[0-9]{6}$');

-- A lost booking has a lost reason and a cancelled one a cancel reason (the owner reviews them).
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_close_reason" CHECK (("stage" <> 'lost' OR "lostReason" IS NOT NULL) AND ("stage" <> 'cancelled' OR "cancelReason" IS NOT NULL));

-- Money is never negative; a payment or a refund is above zero; a deposit never exceeds the total.
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_money_not_negative" CHECK (COALESCE("totalSantim", 0) >= 0 AND COALESCE("depositSantim", 0) >= 0);
ALTER TABLE "quotes" ADD CONSTRAINT "quotes_money_valid" CHECK ("totalSantim" >= 0 AND ("depositSantim" IS NULL OR ("depositSantim" >= 0 AND "depositSantim" <= "totalSantim")));
ALTER TABLE "payments" ADD CONSTRAINT "payments_amount_positive" CHECK ("amountSantim" > 0);
ALTER TABLE "refunds" ADD CONSTRAINT "refunds_amount_positive" CHECK ("amountSantim" > 0);
ALTER TABLE "price_options" ADD CONSTRAINT "price_options_amounts_not_negative" CHECK ("adultSantim" >= 0 AND COALESCE("childSantim", 0) >= 0 AND COALESCE("infantSantim", 0) >= 0);
ALTER TABLE "services" ADD CONSTRAINT "services_fee_valid" CHECK ("defaultFeeSantim" >= 0 AND "quoteValidityHours" > 0);

-- A price-list entry belongs to a package or to a departure: never both, never neither.
ALTER TABLE "price_options" ADD CONSTRAINT "price_options_one_parent" CHECK (("packageId" IS NOT NULL) <> ("departureId" IS NOT NULL));

-- Seats are never negative and held plus sold never exceed the capacity.
ALTER TABLE "departures" ADD CONSTRAINT "departures_seats_valid" CHECK ("capacity" >= 0 AND "seatsHeld" >= 0 AND "seatsSold" >= 0 AND "seatsHeld" + "seatsSold" <= "capacity");

-- A document has content and an owner (a traveler, a booking or a customer).
ALTER TABLE "documents" ADD CONSTRAINT "documents_size_positive" CHECK ("sizeBytes" > 0);
ALTER TABLE "documents" ADD CONSTRAINT "documents_has_owner" CHECK ("travelerId" IS NOT NULL OR "bookingId" IS NOT NULL OR "customerId" IS NOT NULL);

-- An offer ends after it starts.
ALTER TABLE "offers" ADD CONSTRAINT "offers_dates_valid" CHECK ("endsAt" > "startsAt");

-- The settings table holds exactly one row.
ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_single_row" CHECK ("id" = 'site');