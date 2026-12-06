import type { BookingStage, ContactSource, Language, LostReason, PaymentStatus, ServiceKey, StaffArea, StaffRole } from '@jebel/shared';

// SAMPLE DATA for development: invented people, fake phone numbers (+251 91 000 xxxx) and example prices. It mirrors the
// Staff Portal preview (staff/src/data/sample.ts), so the portal can be built against the same story. It is never
// seeded in production, and must never hold real customer data.

/** `areas`: what an admin switched on for this staff member (default: customers and umrah_hajj). `password`: only the super admin has one of their own. */
export type SampleStaff = { key: string; name: string; email: string; role: StaffRole; areas?: StaffArea[]; password?: string };

/** The email the development database's super admin signs in with (the agency's real manager). */
export const SUPER_ADMIN_EMAIL = 'jebelbright@gmail.com';
/** The development password of that account (set only in a database on this computer, never in an online one: see `seedStaff`). */
export const DEVELOPMENT_SUPER_ADMIN_PASSWORD = 'abbajabal@0974';
/** The sample manager this account replaced: its row is renamed in place, so everything it owns stays. */
export const LEGACY_SAMPLE_ADMIN_EMAIL = 'admin@example.test';

export const sampleStaff: SampleStaff[] = [
  { key: 'admin', name: 'Super Admin', email: SUPER_ADMIN_EMAIL, role: 'admin', password: DEVELOPMENT_SUPER_ADMIN_PASSWORD },
  { key: 'hanan', name: 'Hanan Abdi', email: 'hanan@example.test', role: 'staff' },
  { key: 'selam', name: 'Selam Tesfaye', email: 'selam@example.test', role: 'staff', areas: ['customers', 'umrah_hajj', 'payments'] }, // the one who confirms payments when the manager is away
];

const everything = ['visa', 'flights', 'hotels', 'transport', 'guide'] as const;

/**
 * Packages, their departures and the INTERNAL price list (birr per person), all marked "(sample)". The departures are also what the
 * development website lists (date, length, seats, hotel distance, what is included): the last one is sold out, to show how a full
 * departure looks.
 */
export const samplePackages = [
  {
    slug: 'umrah-standard',
    title: 'Standard Umrah (sample)',
    lengthDays: 14,
    departures: [
      { date: '2027-01-12', returnDate: '2027-01-26', capacity: 40, held: 0, sold: 10, hotelDistanceM: 600, includes: everything, prices: { quad: 185_000, triple: 205_000, double: 235_000, child: 150_000, infant: 30_000 } },
      { date: '2027-04-10', returnDate: '2027-04-24', capacity: 40, held: 0, sold: 40, hotelDistanceM: 600, includes: everything, prices: { quad: 185_000, triple: 205_000, double: 235_000, child: 150_000, infant: 30_000 } },
    ],
  },
  {
    slug: 'umrah-ramadan',
    title: 'Ramadan Umrah (sample)',
    lengthDays: 15,
    departures: [{ date: '2027-02-24', returnDate: '2027-03-11', capacity: 30, held: 2, sold: 0, hotelDistanceM: 300, includes: everything, prices: { quad: 210_000, triple: 235_000, double: 265_000, child: 170_000, infant: 30_000 } }],
  },
  {
    slug: 'umrah-economy',
    title: 'Economy Umrah (sample)',
    lengthDays: 10,
    departures: [{ date: '2027-03-20', returnDate: '2027-03-30', capacity: 25, held: 1, sold: 0, hotelDistanceM: 900, includes: ['visa', 'flights', 'hotels', 'transport'], prices: { quad: 150_000, triple: 165_000, double: 190_000, child: 120_000, infant: 25_000 } }],
  },
] as const;

type Traveler = { name: string; passport: 'ok' | 'expiring' | 'missing'; docs: 'verified' | 'received' | 'missing'; visa?: 'approved' | 'submitted'; ticket?: 'issued' };
type Doc = { type: 'passport' | 'photo' | 'vaccination' | 'receipt'; owner: string; status: 'verified' | 'received' };
export type SampleEvent =
  | { kind: 'created'; ago: number }
  | { kind: 'price'; ago: number; by: string; birr: number; days: number }
  | { kind: 'stage'; ago: number; by: string; stage: BookingStage }
  | { kind: 'payment'; ago: number; by: string; birr: number }
  | { kind: 'call' | 'note' | 'message'; ago: number; by: string; text: string }
  | { kind: 'lost'; ago: number; by: string; reason: LostReason };

export type SampleBooking = {
  reference: string;
  service: ServiceKey;
  summary: string;
  customer: { name: string; phone: string; language: Language; source: ContactSource };
  stage: BookingStage;
  payment: PaymentStatus;
  totalBirr: number | null;
  /** Birr paid and verified so far (the sum of the payment events). */
  assignee: string;
  package?: string;
  departure?: string;
  details?: Record<string, string | number>;
  travelers: Traveler[];
  documents: Doc[];
  events: SampleEvent[];
};

const trav = (name: string, o: Partial<Traveler> = {}): Traveler => ({ name, passport: 'ok', docs: 'verified', ...o });
const fresh = (name: string): Traveler => ({ name, passport: 'missing', docs: 'missing' });
const phone = (n: number) => `+2519100${String(n).padStart(5, '0')}`;

/** Payments recorded and still waiting for someone else to verify them (the Payments area's queue). Invented, like everything here. */
export const samplePendingPayments = [
  { reference: 'JB-26-512377', birr: 80_000, method: 'bank_transfer', channel: 'CBE', payer: 'Hawa Usman', transactionRef: 'SAMPLE-FT26331A1', by: 'hanan', ago: 95 },
  { reference: 'JB-26-529131', birr: 50_000, method: 'mobile_money', channel: 'Telebirr', payer: 'Zeynu Ali', transactionRef: 'SAMPLE-TB26331B2', by: 'selam', ago: 40 },
  { reference: 'JB-26-466640', birr: 12_500.5, method: 'cash', channel: 'Office', payer: 'Nuredin Shifa', transactionRef: 'SAMPLE-CASH-0007', by: 'hanan', ago: 15 },
] as const;

export const sampleBookings: SampleBooking[] = [
  {
    reference: 'JB-26-483920', service: 'umrah', summary: 'Umrah, standard, 14 days', customer: { name: 'Abdi Hassan', phone: phone(101), language: 'om', source: 'web' },
    stage: 'in_progress', payment: 'partly_paid', totalBirr: 555_000, assignee: 'hanan', package: 'umrah-standard', departure: '2027-01-12',
    travelers: [trav('Abdi Hassan'), trav('Fatuma Mohammed', { passport: 'expiring', docs: 'received' }), fresh('Kedir Hassan')],
    documents: [{ type: 'passport', owner: 'Abdi Hassan', status: 'verified' }, { type: 'passport', owner: 'Fatuma Mohammed', status: 'received' }, { type: 'vaccination', owner: 'Abdi Hassan', status: 'received' }, { type: 'receipt', owner: 'Abdi Hassan', status: 'verified' }],
    events: [
      { kind: 'created', ago: 2880 }, { kind: 'price', ago: 2860, by: 'hanan', birr: 555_000, days: 2 },
      { kind: 'call', ago: 2400, by: 'hanan', text: 'Abdi accepted the price by phone. He will pay the deposit tomorrow.' },
      { kind: 'stage', ago: 2395, by: 'hanan', stage: 'pending_payment' }, { kind: 'payment', ago: 1500, by: 'admin', birr: 185_000 },
      { kind: 'stage', ago: 1495, by: 'selam', stage: 'confirmed' },
      { kind: 'message', ago: 320, by: 'hanan', text: 'SMS sent: passport copy needed for Kedir, vaccination certificate needed for Fatuma.' },
      { kind: 'stage', ago: 25, by: 'hanan', stage: 'in_progress' },
    ],
  },
  {
    reference: 'JB-26-512377', service: 'umrah', summary: 'Ramadan Umrah, 15 days', customer: { name: 'Hawa Usman', phone: phone(102), language: 'am', source: 'phone' },
    stage: 'price_sent', payment: 'unpaid', totalBirr: 420_000, assignee: 'hanan', package: 'umrah-ramadan', departure: '2027-02-24',
    travelers: [fresh('Hawa Usman'), fresh('Amina Usman')], documents: [],
    events: [{ kind: 'created', ago: 1560 }, { kind: 'price', ago: 1500, by: 'hanan', birr: 420_000, days: 1 }],
  },
  {
    reference: 'JB-26-529104', service: 'flight', summary: 'Addis Ababa to Jeddah, 12 January, 1 adult', customer: { name: 'Mustefa Jemal', phone: phone(103), language: 'en', source: 'web' },
    stage: 'new_request', payment: 'unpaid', totalBirr: null, assignee: 'hanan', travelers: [fresh('Mustefa Jemal')], documents: [], events: [{ kind: 'created', ago: 34 }],
  },
  {
    reference: 'JB-26-529118', service: 'visa', summary: 'Dubai visit visa, 30 days, 2 people', customer: { name: 'Rahma Suleiman', phone: phone(104), language: 'ar', source: 'telegram' },
    stage: 'new_request', payment: 'unpaid', totalBirr: null, assignee: 'selam', travelers: [fresh('Rahma Suleiman'), fresh('Nasir Suleiman')], documents: [], events: [{ kind: 'created', ago: 12 }],
  },
  {
    reference: 'JB-26-529131', service: 'umrah', summary: 'Umrah, economy, 10 days, 20 March', customer: { name: 'Zeynu Ali', phone: phone(105), language: 'om', source: 'web' },
    stage: 'new_request', payment: 'unpaid', totalBirr: null, assignee: 'hanan', package: 'umrah-economy', departure: '2027-03-20', travelers: [fresh('Zeynu Ali')], documents: [], events: [{ kind: 'created', ago: 24 }],
  },
  {
    reference: 'JB-26-529140', service: 'hotel', summary: 'Makkah, 7 nights, 2 rooms, close to the Haram', customer: { name: 'Jemal Awol', phone: phone(106), language: 'am', source: 'web' },
    stage: 'new_request', payment: 'unpaid', totalBirr: null, assignee: 'hanan', travelers: [fresh('Jemal Awol')], documents: [], events: [{ kind: 'created', ago: 8 }],
  },
  {
    reference: 'JB-26-471002', service: 'umrah', summary: 'Umrah, standard, 14 days, 4 travelers', customer: { name: 'Amina Yasin', phone: phone(107), language: 'am', source: 'office' },
    stage: 'confirmed', payment: 'partly_paid', totalBirr: 740_000, assignee: 'hanan', package: 'umrah-standard', departure: '2027-01-12',
    travelers: [trav('Amina Yasin'), trav('Yasin Idris'), trav('Nasra Yasin', { docs: 'received' }), trav('Ilyas Yasin')],
    documents: [{ type: 'passport', owner: 'Amina Yasin', status: 'verified' }, { type: 'receipt', owner: 'Amina Yasin', status: 'received' }],
    events: [
      { kind: 'created', ago: 4300 }, { kind: 'price', ago: 4280, by: 'hanan', birr: 740_000, days: 3 }, { kind: 'stage', ago: 3000, by: 'hanan', stage: 'pending_payment' },
      { kind: 'payment', ago: 700, by: 'admin', birr: 200_000 }, { kind: 'stage', ago: 695, by: 'selam', stage: 'confirmed' },
    ],
  },
  {
    reference: 'JB-26-466640', service: 'umrah', summary: 'Umrah, standard, 14 days', customer: { name: 'Nuredin Shifa', phone: phone(108), language: 'en', source: 'web' },
    stage: 'in_progress', payment: 'paid', totalBirr: 185_000, assignee: 'selam', package: 'umrah-standard', departure: '2027-01-12',
    travelers: [trav('Nuredin Shifa', { visa: 'submitted' })],
    documents: [{ type: 'passport', owner: 'Nuredin Shifa', status: 'verified' }, { type: 'photo', owner: 'Nuredin Shifa', status: 'verified' }, { type: 'receipt', owner: 'Nuredin Shifa', status: 'verified' }],
    events: [{ kind: 'created', ago: 7200 }, { kind: 'price', ago: 7150, by: 'hanan', birr: 185_000, days: 2 }, { kind: 'payment', ago: 5000, by: 'admin', birr: 185_000 }, { kind: 'stage', ago: 90, by: 'selam', stage: 'in_progress' }],
  },
  {
    reference: 'JB-26-455911', service: 'flight', summary: 'Addis Ababa to Dubai, return, 2 adults', customer: { name: 'Sara Tadesse', phone: phone(109), language: 'en', source: 'phone' },
    stage: 'in_progress', payment: 'paid', totalBirr: 62_000, assignee: 'hanan', departure: '2027-01-20',
    travelers: [trav('Sara Tadesse', { ticket: 'issued' }), trav('Dawit Tadesse')],
    documents: [{ type: 'passport', owner: 'Sara Tadesse', status: 'verified' }, { type: 'passport', owner: 'Dawit Tadesse', status: 'verified' }],
    events: [
      { kind: 'created', ago: 9000 }, { kind: 'price', ago: 8950, by: 'hanan', birr: 62_000, days: 2 }, { kind: 'payment', ago: 6000, by: 'admin', birr: 62_000 },
      { kind: 'message', ago: 200, by: 'hanan', text: "E-ticket sent for Sara. Dawit's ticket is waiting for the airline confirmation." },
    ],
  },
  {
    reference: 'JB-26-441270', service: 'umrah', summary: 'Umrah, standard, 14 days, 2 travelers', customer: { name: 'Yasin Omer', phone: phone(110), language: 'ar', source: 'web' },
    stage: 'ready_to_travel', payment: 'paid', totalBirr: 370_000, assignee: 'hanan', package: 'umrah-standard', departure: '2027-01-12',
    travelers: [trav('Yasin Omer', { visa: 'approved', ticket: 'issued' }), trav('Hanifa Omer', { visa: 'approved', ticket: 'issued' })],
    documents: [{ type: 'passport', owner: 'Yasin Omer', status: 'verified' }, { type: 'passport', owner: 'Hanifa Omer', status: 'verified' }],
    events: [{ kind: 'created', ago: 20000 }, { kind: 'payment', ago: 15000, by: 'admin', birr: 370_000 }, { kind: 'stage', ago: 600, by: 'hanan', stage: 'ready_to_travel' }],
  },
  {
    reference: 'JB-26-498822', service: 'visa', summary: 'Umrah visa, 1 person', customer: { name: 'Kedir Ahmed', phone: phone(111), language: 'om', source: 'web' },
    stage: 'pending_payment', payment: 'unpaid', totalBirr: 95_000, assignee: 'selam', travelers: [trav('Kedir Ahmed', { docs: 'received' })],
    documents: [{ type: 'receipt', owner: 'Kedir Ahmed', status: 'received' }],
    events: [{ kind: 'created', ago: 3000 }, { kind: 'price', ago: 2950, by: 'selam', birr: 95_000, days: 3 }, { kind: 'stage', ago: 600, by: 'selam', stage: 'pending_payment' }],
  },
  {
    reference: 'JB-26-402310', service: 'tour', summary: 'Harar, 2 days, 5 people', customer: { name: 'Ahmed Seid', phone: phone(112), language: 'en', source: 'web' },
    stage: 'lost', payment: 'unpaid', totalBirr: 150_000, assignee: 'hanan', travelers: [fresh('Ahmed Seid')], documents: [],
    events: [{ kind: 'created', ago: 12000 }, { kind: 'price', ago: 11900, by: 'hanan', birr: 150_000, days: 2 }, { kind: 'lost', ago: 4000, by: 'hanan', reason: 'price_too_high' }],
  },
  {
    reference: 'JB-26-531001', service: 'hajj', summary: 'Hajj pre-registration, 3 people', customer: { name: 'Hussein Abdella', phone: phone(204), language: 'om', source: 'web' },
    stage: 'new_request', payment: 'unpaid', totalBirr: null, assignee: 'hanan', details: { people: 3 }, travelers: [fresh('Hussein Abdella')], documents: [], events: [{ kind: 'created', ago: 1200 }],
  },
  {
    reference: 'JB-26-531002', service: 'hajj', summary: 'Hajj pre-registration, 2 people', customer: { name: 'Mebrat Girma', phone: phone(205), language: 'am', source: 'phone' },
    stage: 'new_request', payment: 'unpaid', totalBirr: null, assignee: 'hanan', details: { people: 2 }, travelers: [fresh('Mebrat Girma')], documents: [], events: [{ kind: 'created', ago: 2900 }],
  },
];

/** Messages and call-back requests (the inbox tabs "Messages" and "Call-backs"). */
export const sampleEnquiries = [
  { name: 'Hiwot Alemu', phone: phone(201), service: 'visa', language: 'am', message: 'Is the Dubai visa 30 or 60 days for a family of four? Please call me.', ago: 47 },
  { name: 'Bilal Nasir', phone: phone(202), service: 'umrah', language: 'en', message: 'What documents do I need for Umrah? I only have a passport so far.', ago: 95 },
  { name: 'Zahra Kemal', phone: phone(203), service: 'flight', language: 'om', message: 'Please call me about flights to Madinah. Best time: 14:30.', ago: 150 },
] as const satisfies readonly { name: string; phone: string; service: ServiceKey; language: Language; message: string; ago: number }[];

/** A few chat messages so the Staff Portal's Chat has something to show in development: oldest first, `ago` in minutes, `read` = the receiver opened it. Made only while the chat is empty. */
export const sampleChat = [
  { from: 'hanan', to: 'admin', ago: 190, read: true, body: 'Good morning! The Dubai visa documents for Rahma Suleiman are ready. Can you check JB-26-529118?' },
  { from: 'admin', to: 'hanan', ago: 184, read: true, body: 'Checking now. Please also call Hawa Usman about the blurry passport scan.' },
  { from: 'hanan', to: 'admin', ago: 170, read: true, body: 'Done, she will send a new photo this afternoon.' },
  { from: 'selam', to: 'admin', ago: 25, read: false, body: 'Two payments are waiting to be verified. I recorded them, so someone else needs to check them.' },
  { from: 'selam', to: 'admin', ago: 24, read: false, body: 'Can you take one of them when you are free?' },
] as const satisfies readonly { from: string; to: string; ago: number; read: boolean; body: string }[];
