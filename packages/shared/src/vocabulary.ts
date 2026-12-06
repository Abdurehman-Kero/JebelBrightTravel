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

/**
 * Only two kinds of staff account (decision D12): `admin` is the CEO (or owner) and can do everything, including adding
 * people and choosing what each of them may open; `staff` is everyone else and does the daily work.
 */
export const staffRoles = ['admin', 'staff'] as const;
export type StaffRole = (typeof staffRoles)[number];

/**
 * The areas of the Staff Portal an admin switches on or off for each staff member. Everyone can always open Today, Inbox
 * and Bookings (the daily work of requests and bookings); these five are the choices. Admins have all of them.
 */
export const staffAreas = ['customers', 'umrah_hajj', 'payments', 'website', 'reports'] as const;
export type StaffArea = (typeof staffAreas)[number];

/**
 * What a new staff member gets unless the admin chooses otherwise: the daily work, customers, Umrah & Hajj and the website
 * content (photos, videos, announcements...), which both the CEO and staff keep up to date; not money or reports.
 */
export const defaultStaffAreas: readonly StaffArea[] = ['customers', 'umrah_hajj', 'website'];

/** Only admins open these, and an admin cannot hand them out: staff accounts and the settings behind them. To share them, make the person an admin. */
export const adminOnlyAreas = ['settings'] as const;

/** The two facts that decide what a signed-in person may open (the API's `StaffPrincipal` has them too). */
export interface StaffAccess {
  role: StaffRole;
  areas: readonly StaffArea[];
}

/**
 * Whether this person may open an area of the Staff Portal, or call the API behind it. Admins may open everything. For
 * staff, the choosable areas need their switch on, the admin-only areas stay closed, and every other area (Today, Inbox,
 * Bookings...) is open.
 */
export function canAccess(person: StaffAccess, area: string): boolean {
  if (person.role === 'admin') return true;
  if ((adminOnlyAreas as readonly string[]).includes(area)) return false;
  if ((staffAreas as readonly string[]).includes(area)) return person.areas.includes(area as StaffArea);
  return true;
}

/** Gallery filters on the website. */
export const galleryCategories = ['umrah', 'hajj', 'tours', 'hotels', 'travelers', 'team'] as const;
export type GalleryCategory = (typeof galleryCategories)[number];

/** Trip video groups on the website. */
export const videoCategories = ['umrah', 'hajj', 'tours', 'story'] as const;
export type VideoCategory = (typeof videoCategories)[number];

/**
 * Where a website video lives. `youtube` and `tiktok` videos play on our pages (loaded only when a visitor taps them); `link`
 * is any other address, which opens on its own website. See `video-link.ts`.
 */
export const videoProviders = ['youtube', 'tiktok', 'link'] as const;
export type VideoProvider = (typeof videoProviders)[number];

/** The shape a video was made in: `wide` for large screens (16:9), `phone` for one filmed or edited upright (9:16). The website's player takes that shape. */
export const videoShapes = ['wide', 'phone'] as const;
export type VideoShape = (typeof videoShapes)[number];

/** The groups the website's tours are filtered by. A tour's own label ("Bird Watching") is text staff write. */
export const tourThemes = ['nature', 'wildlife', 'culture', 'relax'] as const;
export type TourTheme = (typeof tourThemes)[number];

/**
 * What a question on the website's FAQ is about: the general questions, or one service. The topic decides where it shows: the
 * FAQ page lists every topic, and each service page shows its own (General also feeds the home page). Hotels and transport
 * share one page, so they share the topic `hotel`.
 */
export const faqTopics = ['general', 'umrah', 'hajj', 'visa', 'flight', 'hotel', 'tour'] as const;
export type FaqTopic = (typeof faqTopics)[number];

/** Where a customer or a request came from. */
/** How staff reached a customer after a request (the "contacted" tick). */
export const contactVias = ['call', 'whatsapp', 'telegram', 'other'] as const;
export type ContactVia = (typeof contactVias)[number];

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

/** What a departure's package includes, as the website's departure cards show it (an icon and a word each). */
export const packageIncludes = ['visa', 'flights', 'hotels', 'transport', 'guide'] as const;
export type PackageInclude = (typeof packageIncludes)[number];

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
