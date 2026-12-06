import { serviceKeys, serviceSaleModes, type ServiceKey } from '@jebel/shared';
import type { PrismaClient } from '../../src/generated/prisma/client.js';
import { seedFaq } from './faq.js';
import { seedPageTexts } from './page-texts.js';
import { seedUmrahLevels } from './umrah-levels.js';

// Reference data: what the system needs to work, safe for every environment. It is created once and never overwritten
// (staff edit it afterwards in the Staff Portal). Everything here comes from the agreed answers in
// docs/plan/07-questions.md or from the agency's real details; what the owner still has to send stays empty.

const item = (key: string, en: string, required = true) => ({ key, label: { en }, required });

/** Starting document lists (Q13), to be confirmed against the current rules. Hajj waits for the owner's process (Q15). */
const documentChecklists: Record<ServiceKey, ReturnType<typeof item>[]> = {
  umrah: [
    item('passport', 'Passport valid for at least 6 months after your return'),
    item('photo', 'Photo on a white background'),
    item('meningitis', 'Meningitis (ACWY) vaccination certificate'),
  ],
  hajj: [],
  visa: [item('passport', 'Passport'), item('photo', 'Photo on a white background')],
  flight: [item('passport', 'Passport (the name on the ticket must match it)')],
  tour: [],
  hotel: [],
  transport: [],
};

// English only for now: the six-language texts move from the website's dictionaries into the database with the content (M3).
const serviceTexts: Record<ServiceKey, { title: string; summary: string }> = {
  umrah: { title: 'Umrah', summary: 'Packages with visa, flights, hotels near the Haram and a guide.' },
  hajj: { title: 'Hajj', summary: 'Information and pre-registration for Hajj.' },
  visa: { title: 'Visas', summary: 'Umrah and Dubai visit visas, prepared for you.' },
  flight: { title: 'Flights', summary: 'Tickets to Jeddah, Madinah and anywhere you need.' },
  tour: { title: 'Tours', summary: 'Day trips and tours inside Ethiopia.' },
  hotel: { title: 'Hotels', summary: 'Hotels in Makkah, Madinah and beyond.' },
  transport: { title: 'Transport', summary: 'Airport transfers and transport for your group.' },
};

/** Umrah visa and the Dubai visit visa (30 and 60 days): the visas offered at launch (Q17). Prices come from the owner. */
const visaProducts = [
  { slug: 'umrah-saudi-arabia', country: 'SA', kind: 'umrah', title: 'Umrah visa (Saudi Arabia)', summary: 'Visa for Umrah, prepared with your documents.', stayDays: null },
  { slug: 'dubai-visit-30', country: 'AE', kind: 'visit', title: 'Dubai visit visa, 30 days', summary: 'A visit visa for 30 days in Dubai.', stayDays: 30 },
  { slug: 'dubai-visit-60', country: 'AE', kind: 'visit', title: 'Dubai visit visa, 60 days', summary: 'A visit visa for 60 days in Dubai.', stayDays: 60 },
] as const;

/** The agency's real contact details (frontend/src/content/agency.ts). Hours, social links and accounts wait for the owner. */
const siteSettings = {
  phones: [
    { display: '+251 91 228 9996', tel: '+251912289996', whatsapp: true, telegram: false },
    { display: '+251 98 877 0707', tel: '+251988770707', whatsapp: false, telegram: false },
  ],
  emails: [{ label: 'General', address: 'jebelbrighttravel@gmail.com' }],
  address: { lines: ['Jemo 1, Kelela Building', '4th floor, office no. 4', 'Addis Ababa, Ethiopia'], city: 'Addis Ababa', country: 'ET' },
  mapUrl: 'https://www.google.com/maps?cid=14762590680684977695', // the place "Kelela Building | ከለላ ህንፃ, XP67+7PM", by its own number
  /** The owner's list of other places of the tours page (names of places, in Latin letters). */
  /** Telegram is reached by the agency's username, not by a phone number. */
  socials: { telegram: 'https://t.me/Abbaa_jabal' },
  tourPlaces: ['Dinsho', 'Wendo', 'Hawassa', 'Beynuna Village', 'Doho Lodge', 'Arba Minch', 'Sannate', 'Qondodo', 'Asgori', 'Wenchi', 'Langano', 'Bishoftu', 'Nejashi Mosque'],
};

export async function seedReferenceData(prisma: PrismaClient): Promise<void> {
  for (const [position, key] of serviceKeys.entries()) {
    const { title, summary } = serviceTexts[key];
    await prisma.service.upsert({
      where: { key },
      update: {},
      create: { key, saleMode: serviceSaleModes[key], title: { en: title }, summary: { en: summary }, documentChecklist: documentChecklists[key], quoteValidityHours: 48, position },
    });
  }

  for (const [position, product] of visaProducts.entries()) {
    await prisma.visaProduct.upsert({
      where: { slug: product.slug },
      update: {},
      create: {
        slug: product.slug,
        country: product.country,
        kind: product.kind,
        title: { en: product.title },
        summary: { en: product.summary },
        stayDays: product.stayDays,
        checklist: documentChecklists.visa,
        position,
      },
    });
  }

  await prisma.siteSettings.upsert({ where: { id: 'site' }, update: {}, create: { id: 'site', ...siteSettings } });

  // The website's starting questions and answers and the levels of Umrah (both need the services above: they belong to one).
  await seedFaq(prisma);
  await seedUmrahLevels(prisma);
  // The page texts (About, why us, how it works): the wording the website already has, for staff to edit.
  await seedPageTexts(prisma);
}
