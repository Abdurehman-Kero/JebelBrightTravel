import * as shared from '@jebel/shared';
import * as database from '../generated/prisma/enums.js';

// The database enums (prisma/schema.prisma) and the vocabulary in @jebel/shared are two spellings of the same lists.
// This test keeps them equal, so the Staff Portal, the website and the API can never disagree about a stage or a role.
const counterparts = {
  Language: shared.languages,
  StaffLanguage: shared.staffLanguages,
  StaffRole: shared.staffRoles,
  StaffArea: shared.staffAreas,
  GalleryCategory: shared.galleryCategories,
  VideoCategory: shared.videoCategories,
  VideoProvider: shared.videoProviders,
  VideoShape: shared.videoShapes,
  TourTheme: shared.tourThemes,
  ContactSource: shared.contactSources,
  ContactVia: shared.contactVias,
  Gender: shared.genders,
  ServiceKey: shared.serviceKeys,
  SaleMode: shared.saleModes,
  PublishStatus: shared.publishStatuses,
  DepartureStatus: shared.departureStatuses,
  PackageInclude: shared.packageIncludes,
  RoomType: shared.roomTypes,
  PassengerKind: shared.passengerKinds,
  BookingStage: shared.bookingStages,
  PaymentStatus: shared.paymentStatuses,
  LostReason: shared.lostReasons,
  DocumentsState: shared.documentsStates,
  VisaState: shared.visaStates,
  TicketState: shared.ticketStates,
  QuoteStatus: shared.quoteStatuses,
  AcceptedVia: shared.acceptedVia,
  PaymentMethod: shared.paymentMethods,
  PaymentRecordStatus: shared.paymentRecordStatuses,
  RefundStatus: shared.refundStatuses,
  TimelineType: shared.timelineTypes,
  DocumentType: shared.documentTypes,
  DocumentStatus: shared.documentStatuses,
  VisaApplicationStatus: shared.visaApplicationStatuses,
  TicketStatus: shared.ticketStatuses,
  VoucherType: shared.voucherTypes,
  SupplierKind: shared.supplierKinds,
  EnquiryStatus: shared.enquiryStatuses,
  NotificationChannel: shared.notificationChannels,
  NotificationStatus: shared.notificationStatuses,
} as const;

const databaseEnums = database as unknown as Record<string, Record<string, string>>;

describe('database enums and @jebel/shared', () => {
  it('has a shared list for every database enum and the other way round', () => {
    expect(Object.keys(databaseEnums).sort()).toEqual(Object.keys(counterparts).sort());
  });

  it.each(Object.entries(counterparts))('%s has the same values in both places', (name, list) => {
    expect(Object.values(databaseEnums[name]!).sort()).toEqual([...list].sort());
  });
});
