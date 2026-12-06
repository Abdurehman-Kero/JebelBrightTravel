import type { Metadata } from "next";
import { agency } from "@/content/agency";
import { localeInfo, locales, type Locale } from "@/i18n/config";
import type { Contact } from "./contact";

/**
 * What search engines read about a page: its title and description (written for people searching, in `dictionaries/*.ts` under `seo`),
 * the canonical address, the same page in the other five languages (hreflang) and the preview shown when the link is shared. The
 * preview picture is the one card in `public/brand/share-card.jpg`, named here for every page: a page that writes its own preview text
 * would otherwise lose the picture. `title.absolute` keeps the title as written (it already ends with the brand), instead of adding the
 * brand a second time.
 */
export const shareCard = { url: "/brand/share-card.jpg", width: 1200, height: 630, alt: "Jebel Bright Travel Agency: our flag and mug on a chair in front of the Prophet's Mosque umbrellas in Madinah" };

export function pageMetadata({ locale, path, title, description }: { locale: Locale; path: string; title: string; description: string }): Metadata {
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: `/${locale}${path}`,
      languages: { ...Object.fromEntries(locales.map((l) => [l, `/${l}${path}`])), "x-default": `/en${path}` },
    },
    openGraph: { type: "website", siteName: agency.name, locale: localeInfo[locale].og, title, description, url: `/${locale}${path}`, images: [shareCard] },
    twitter: { card: "summary_large_image", title, description, images: [shareCard] },
  };
}

/** A safe way to put JSON-LD in a <script>: nothing in the data can close the tag. */
export const jsonLdText = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

const languageNames = ["English", "Oromo", "Amharic", "Arabic", "Somali", "Tigrinya"];
const services = ["Umrah", "Hajj", "Flight tickets", "Umrah visa", "Dubai visa", "Hotels and transport", "Tours in Ethiopia"];

/**
 * The agency as search engines understand it (schema.org TravelAgency + WebSite): name, address, phones, e-mail, social pages, languages
 * and what it does. Taken from the contact details the agency keeps in the Staff Portal, so a change there reaches Google too. No prices
 * anywhere (decision D1).
 */
export function businessJsonLd(contact: Contact, locale: Locale, description: string) {
  const origin = agency.url;
  const lines = contact.address;
  const phones = contact.phones.map((phone) => phone.tel);
  const sameAs = Object.values(contact.socials).filter((value): value is string => Boolean(value));
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TravelAgency",
        "@id": `${origin}/#agency`,
        name: agency.name,
        url: `${origin}/${locale}`,
        description,
        logo: { "@type": "ImageObject", url: `${origin}/brand/logo.png` },
        image: `${origin}${shareCard.url}`,
        telephone: phones[0],
        email: contact.emails[0]?.address,
        address: {
          "@type": "PostalAddress",
          streetAddress: lines.length > 1 ? lines.slice(0, -1).join(", ") : lines[0],
          addressLocality: "Addis Ababa",
          addressCountry: "ET",
        },
        hasMap: contact.mapUrl,
        areaServed: { "@type": "Country", name: "Ethiopia" },
        availableLanguage: languageNames,
        knowsAbout: services,
        contactPoint: phones.map((telephone) => ({ "@type": "ContactPoint", telephone, contactType: "customer service", areaServed: "ET", availableLanguage: languageNames })),
        ...(sameAs.length > 0 ? { sameAs } : {}),
        ...(contact.licenseNumber ? { identifier: contact.licenseNumber } : {}),
      },
      {
        "@type": "WebSite",
        "@id": `${origin}/#website`,
        url: origin,
        name: agency.name,
        inLanguage: [...locales],
        publisher: { "@id": `${origin}/#agency` },
      },
    ],
  };
}

/** The trail "Home > (the page in between) > this page" for a page with a title block (shown by Google instead of the long address). */
export function breadcrumbJsonLd(locale: Locale, homeName: string, pageName: string, parent?: { name: string; path: string }) {
  const trail = [
    { name: homeName, item: `${agency.url}/${locale}` },
    ...(parent ? [{ name: parent.name, item: `${agency.url}/${locale}${parent.path}` }] : []),
    { name: pageName },
  ];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((entry, i) => ({ "@type": "ListItem", position: i + 1, ...entry })),
  };
}
