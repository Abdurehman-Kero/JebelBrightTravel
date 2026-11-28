// The words every part of the system agrees on. Each list is the single definition: the database enums in
// backend/prisma/schema.prisma must match it (a test in the backend compares them), the Staff Portal and the website
// import the types, and the API validates input with the matching zod enums (see schemas.ts).

/** Website and customer languages (decision D4). English is the default and the fallback for missing translations. */
export const languages = ['en', 'om', 'am', 'ar', 'so', 'ti'] as const;
export type Language = (typeof languages)[number];
export const defaultLanguage: Language = 'en';
/** Languages written right to left. */
export const rtlLanguages: readonly Language[] = ['ar'];

/** Staff Portal interface languages (decision D5). */
export const staffLanguages = ['en', 'om', 'am', 'ar'] as const;
export type StaffLanguage = (typeof staffLanguages)[number];

export const staffRoles = ['admin', 'manager', 'sales', 'ticketing', 'visa', 'coordinator', 'finance', 'content'] as const;
export type StaffRole = (typeof staffRoles)[number];

/** Where a customer or a request came from. */
export const contactSources = ['web', 'phone', 'telegram', 'whatsapp', 'office', 'referral'] as const;
export type ContactSource = (typeof contactSources)[number];

export const genders = ['male', 'female'] as const;
export type Gender = (typeof genders)[number];

export const serviceKeys = ['umrah', 'hajj', 'visa', 'flight', 'tour', 'hotel', 'transport'] as const;
export type ServiceKey = (typeof serviceKeys)[number];

/** How a service is sold (docs/plan/03-website.md, request flows). */
export const saleModes = ['package', 'preregistration', 'application', 'price_request', 'enquiry'] as const;
export type SaleMode = (typeof saleModes)[number];

/** The usual way each service is sold. */
export const serviceSaleModes: Readonly<Record<ServiceKey, SaleMode>> = {
  umrah: 'package',
  hajj: 'preregistration',
  visa: 'application',
  flight: 'price_request',
  tour: 'package',
  hotel: 'enquiry',
  transport: 'enquiry',
};

export const publishStatuses = ['draft', 'published', 'archived'] as const;
export type PublishStatus = (typeof publishStatuses)[number];

export const departureStatuses = ['open', 'few_seats', 'full', 'closed'] as const;
export type DepartureStatus = (typeof departureStatuses)[number];

export const roomTypes = ['quad', 'triple', 'double', 'single'] as const;
export type RoomType = (typeof roomTypes)[number];

export const passengerKinds = ['adult', 'child', 'infant'] as const;
export type PassengerKind = (typeof passengerKinds)[number];

/** Where a request or booking is. See stages.ts for the allowed moves. */
export const bookingStages = [
  'new_request',
  'price_sent',
  'pending_payment',
  'confirmed',
  'in_progress',
  'ready_to_travel',
  'traveling',
  'completed',
  'lost',
  'cancelled',
] as const;
export type BookingStage = (typeof bookingStages)[number];

export const paymentStatuses = ['unpaid', 'partly_paid', 'paid', 'refund_pending', 'refunded'] as const;
export type PaymentStatus = (typeof paymentStatuses)[number];

export const lostReasons = ['price_too_high', 'chose_other_agency', 'changed_plans', 'no_answer', 'other'] as const;
export type LostReason = (typeof lostReasons)[number];

export const documentsStates = ['missing', 'received', 'verified'] as const;
export type DocumentsState = (typeof documentsStates)[number];

export const visaStates = ['not_needed', 'preparing', 'submitted', 'approved', 'rejected'] as const;
export type VisaState = (typeof visaStates)[number];

export const ticketStates = ['not_needed', 'pending', 'issued'] as const;
export type TicketState = (typeof ticketStates)[number];

export const quoteStatuses = ['draft', 'sent', 'accepted', 'expired', 'declined'] as const;
export type QuoteStatus = (typeof quoteStatuses)[number];

export const acceptedVia = ['tracking_page', 'phone', 'office'] as const;
export type AcceptedVia = (typeof acceptedVia)[number];

export const paymentMethods = ['bank_transfer', 'mobile_money', 'cash', 'online'] as const;
export type PaymentMethod = (typeof paymentMethods)[number];

export const paymentRecordStatuses = ['submitted', 'verified', 'rejected'] as const;
export type PaymentRecordStatus = (typeof paymentRecordStatuses)[number];

export const refundStatuses = ['requested', 'approved', 'processed', 'rejected'] as const;
export type RefundStatus = (typeof refundStatuses)[number];

export const timelineTypes = ['created', 'stage_change', 'note', 'call', 'message', 'file', 'quote', 'payment', 'assignment'] as const;
export type TimelineType = (typeof timelineTypes)[number];

export const documentTypes = ['passport', 'photo', 'vaccination', 'visa', 'ticket', 'receipt', 'voucher', 'other'] as const;
export type DocumentType = (typeof documentTypes)[number];

export const documentStatuses = ['received', 'verified', 'rejected'] as const;
export type DocumentStatus = (typeof documentStatuses)[number];

export const visaApplicationStatuses = ['preparing', 'submitted', 'approved', 'rejected'] as const;
export type VisaApplicationStatus = (typeof visaApplicationStatuses)[number];

export const ticketStatuses = ['issued', 'voided', 'refunded'] as const;
export type TicketStatus = (typeof ticketStatuses)[number];

export const voucherTypes = ['hotel', 'transport', 'tour'] as const;
export type VoucherType = (typeof voucherTypes)[number];

export const supplierKinds = ['hotel', 'airline', 'transport', 'visa_agent', 'other'] as const;
export type SupplierKind = (typeof supplierKinds)[number];

export const enquiryStatuses = ['received', 'handled', 'closed'] as const;
export type EnquiryStatus = (typeof enquiryStatuses)[number];

export const notificationChannels = ['sms', 'email', 'telegram'] as const;
export type NotificationChannel = (typeof notificationChannels)[number];

export const notificationStatuses = ['queued', 'sent', 'failed'] as const;
export type NotificationStatus = (typeof notificationStatuses)[number];
