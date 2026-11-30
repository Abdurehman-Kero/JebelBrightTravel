import { agency } from "@/content/agency";
import { getSite, type SiteDetails, type Texts } from "./content";

// The agency's contact details as the pages show them: what people saved in the Staff Portal (Website, Contact), and for any
// part that is still empty (or while the API cannot be reached) the built-in details of `content/agency.ts`, so a phone
// number or the office address never disappears from the site.

export type Phone = { display: string; tel: string; whatsapp: boolean; telegram: boolean };
export type SocialKey = keyof SiteDetails["socials"];

export type Contact = {
  phones: Phone[];
  /** The first phone: the call buttons use it. */
  mainPhone: Phone;
  emails: { label: string; address: string }[];
  address: string[];
  mapUrl: string;
  /** Where "Chat on Telegram" goes: the agency's Telegram link if one was saved, else the first phone that is on Telegram. Null hides the button. */
  telegramUrl: string | null;
  /** The number "Chat on WhatsApp" opens (digits only), from the first phone that is on WhatsApp. Null hides the button. */
  whatsappNumber: string | null;
  /** Opening and answering times as written by the agency, or null to keep the built-in text of the Contact page. */
  hours: Texts | null;
  licenseNumber: string | null;
  socials: SiteDetails["socials"];
};

const builtInPhones: Phone[] = agency.phones.map((phone, index) => ({ ...phone, whatsapp: index === 0, telegram: index === 0 }));

export async function getContact(): Promise<Contact> {
  const site = await getSite();
  const phones = site.phones.length > 0 ? site.phones : builtInPhones;
  const emails = site.emails.length > 0 ? site.emails : [{ label: "General", address: agency.email }];
  const address = site.address && site.address.lines.length > 0 ? site.address.lines : [...agency.address];
  const telegramPhone = phones.find((phone) => phone.telegram);
  const whatsappPhone = phones.find((phone) => phone.whatsapp);
  return {
    phones,
    mainPhone: phones[0] ?? builtInPhones[0],
    emails,
    address,
    mapUrl: site.mapUrl ?? agency.mapUrl,
    telegramUrl: site.socials.telegram ?? (telegramPhone ? `https://t.me/${telegramPhone.tel}` : null),
    whatsappNumber: whatsappPhone ? whatsappPhone.tel.replace(/\D/g, "") : null,
    hours: site.hours,
    licenseNumber: site.licenseNumber ?? agency.licenseNumber,
    socials: site.socials,
  };
}

/** A WhatsApp chat with the agency that starts with `text` already typed. */
export const whatsappLink = (number: string, text: string) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
