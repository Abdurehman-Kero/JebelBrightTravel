import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone, ShieldCheck, type LucideIcon } from "lucide-react";
import { siFacebook, siInstagram, siTelegram, siTiktok, siX, siYoutube, type SimpleIcon } from "simple-icons";
import logo from "@/assets/brand/logo.png";
import { agency } from "@/content/agency";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { getContact, type SocialKey } from "@/lib/contact";
import { LetterheadBottom } from "@/components/brand/Letterhead";
import { BrandIcon } from "@/components/ui/icons";
import { flipRtl } from "@/components/ui/styles";
import { LanguageSwitcher } from "./LanguageSwitcher";

/** The agency's pages on social networks, in this order; a network without a saved link is left out. */
const socialNetworks: { key: SocialKey; name: string; icon: SimpleIcon }[] = [
  { key: "facebook", name: "Facebook", icon: siFacebook },
  { key: "instagram", name: "Instagram", icon: siInstagram },
  { key: "youtube", name: "YouTube", icon: siYoutube },
  { key: "tiktok", name: "TikTok", icon: siTiktok },
  { key: "telegram", name: "Telegram", icon: siTelegram },
  { key: "x", name: "X", icon: siX },
];

/** Contact line in the letterhead style: text next to a small sky square with a white icon. */
function ContactLine({ Icon, children }: { Icon: LucideIcon; children: React.ReactNode }) {
  return (
    // Phones: the icon above its lines, everything centred like the rest of the footer; from md the icon sits at the start.
    <li className="flex flex-col items-center gap-2 text-center md:flex-row md:items-start md:gap-3 md:text-start">
      <span className="grid size-9 shrink-0 place-items-center rounded-md bg-sky text-white">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <span className="md:pt-1.5">{children}</span>
    </li>
  );
}

// Footer in the owner's letterhead style: white paper, contact block with sky squares,
// and the letterhead's bottom band (exact shapes and colors) closing the page.
export async function Footer({ t, locale }: { t: Dictionary; locale: Locale }) {
  const contact = await getContact();
  const socials = socialNetworks.filter((network) => contact.socials[network.key]);
  const href = (path: string) => `/${locale}/${path}`;
  const services = [
    { label: t.services.items.umrah.title, path: "umrah" },
    { label: t.services.items.hajj.title, path: "hajj" },
    { label: t.services.items.flights.title, path: "flights" },
    { label: t.services.items.visas.title, path: "visas" },
    { label: t.services.items.tours.title, path: "tours" },
    { label: t.nav.hotelsTransport, path: "hotels" },
  ];
  const company = [
    { label: t.nav.gallery, path: "gallery" },
    { label: t.nav.about, path: "about" },
    { label: t.nav.contact, path: "contact" },
    { label: t.footer.faq, path: "faq" },
    { label: t.common.trackBooking, path: "track" },
  ];
  const heading = "flex items-center justify-center gap-2.5 text-xs font-bold uppercase tracking-wider text-navy md:justify-start md:text-sm";
  const bar = <span aria-hidden="true" className="h-1 w-6 rounded-full bg-sky" />;
  const link = "text-ink-muted hover:text-navy";

  return (
    <footer className="relative border-t border-line bg-white">
      <div className="page-container grid grid-cols-2 gap-x-4 gap-y-8 pb-8 pt-10 text-center md:grid-cols-2 md:gap-10 md:pb-10 md:pt-14 md:text-start lg:grid-cols-[1.25fr_0.9fr_0.9fr_1.35fr]">
        <div className="col-span-2 md:col-span-1">
          <Link href={`/${locale}`} className="inline-block rounded-lg" aria-label={agency.name}>
            <Image src={logo} alt={agency.name} sizes="180px" className="h-16 w-auto md:h-24" />
          </Link>
          <p className="mx-auto mt-3 max-w-xs text-[0.95rem] text-ink-muted md:mx-0 md:mt-5 md:text-base">{t.footer.tagline}</p>
          <p className="mt-4 inline-flex items-center gap-2 md:mt-5 rounded-full bg-sky-50 px-3 py-1.5 text-sm font-semibold text-navy ring-1 ring-sky-100">
            <ShieldCheck className="size-4 text-sky-700" aria-hidden="true" />
            {t.footer.licensed}
            {contact.licenseNumber && <span className="text-ink-muted">· {contact.licenseNumber}</span>}
          </p>
        </div>
        <nav aria-label={t.footer.services}>
          <p className={heading}>{bar}{t.footer.services}</p>
          <ul className="mt-3 grid gap-2 text-[0.95rem] md:mt-5 md:gap-2.5 md:text-base">
            {services.map((s) => (
              <li key={s.path}><Link href={href(s.path)} className={link}>{s.label}</Link></li>
            ))}
          </ul>
        </nav>
        <nav aria-label={t.footer.company}>
          <p className={heading}>{bar}{t.footer.company}</p>
          <ul className="mt-3 grid gap-2 text-[0.95rem] md:mt-5 md:gap-2.5 md:text-base">
            {company.map((c) => (
              <li key={c.path}><Link href={href(c.path)} className={link}>{c.label}</Link></li>
            ))}
          </ul>
        </nav>
        <div className="col-span-2 md:col-span-1">
          <p className={heading}>{bar}{t.footer.help}</p>
          <ul className="mt-3 grid justify-items-center gap-3 text-[0.95rem] text-navy md:mt-5 md:justify-items-start md:gap-3.5 md:text-base">
            <ContactLine Icon={Phone}>
              {contact.phones.map((p) => (
                <a key={p.tel} href={`tel:${p.tel}`} className="block font-semibold hover:text-sky-700" dir="ltr">{p.display}</a>
              ))}
            </ContactLine>
            <ContactLine Icon={Mail}>
              {contact.emails.map((email) => (
                <a key={email.address} href={`mailto:${email.address}`} className="block break-all hover:text-sky-700">{email.address}</a>
              ))}
            </ContactLine>
            <ContactLine Icon={MapPin}>
              <a href={contact.mapUrl} target="_blank" rel="noopener noreferrer" className="hover:text-sky-700" dir="ltr">
                {contact.address.join(", ")}
              </a>
            </ContactLine>
          </ul>
          {socials.length > 0 && (
            <ul className="mt-4 flex flex-wrap justify-center gap-2 md:mt-5 md:justify-start">
              {socials.map((network) => (
                <li key={network.key}>
                  <a href={contact.socials[network.key]} target="_blank" rel="noopener noreferrer" aria-label={network.name} title={network.name} className="grid size-10 place-items-center rounded-full bg-sky-50 text-navy ring-1 ring-sky-100 hover:bg-sky hover:text-white md:size-11">
                    <BrandIcon icon={network.icon} className="size-5" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="page-container grid gap-4 border-t border-line py-5 text-center md:gap-5 md:py-6 md:text-start lg:pb-8">
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 md:justify-start">
          <span className="text-sm font-semibold text-navy">{t.footer.languages}:</span>
          <LanguageSwitcher locale={locale} variant="list" labels={{ language: t.footer.languages, chooseLanguage: t.common.chooseLanguage }} />
        </div>
        <div className="flex flex-col gap-3 text-[0.8rem] text-ink-muted sm:flex-row sm:items-center sm:justify-between sm:text-sm">
          <p>{t.footer.rights}</p>
          <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2 sm:justify-start">
            <li><Link href={href("terms")} className="hover:text-navy">{t.footer.terms}</Link></li>
            <li><Link href={href("privacy")} className="hover:text-navy">{t.footer.privacy}</Link></li>
            <li><Link href={href("refunds")} className="hover:text-navy">{t.footer.refunds}</Link></li>
          </ul>
        </div>
      </div>

      <LetterheadBottom className={`block h-14 w-full sm:h-32 lg:h-44 ${flipRtl}`} />
      {/* Phones: room for the fixed action bar, so it never covers the band. */}
      <div aria-hidden="true" className="h-[calc(var(--action-bar-h)+env(safe-area-inset-bottom))] bg-white lg:hidden" />
    </footer>
  );
}
