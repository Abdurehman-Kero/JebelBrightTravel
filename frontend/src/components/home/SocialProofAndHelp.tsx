import Link from "next/link";
import { ArrowRight, ChevronDown, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { getContact } from "@/lib/contact";
import type { FaqItem } from "@/lib/faq";
import { LetterheadTop } from "@/components/brand/Letterhead";
import { ChatLinks } from "@/components/site/ChatLinks";
import { OfficeMap } from "@/components/site/OfficeMap";
import { plain } from "@/components/ui/Accent";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { card, flipRtl } from "@/components/ui/styles";

// Accordion with <details>: no JavaScript. The first answer (why no prices) is open by default. `items` are the first five
// general questions of the FAQ (written in the Staff Portal); the section is left out when there are none.
export function FaqPreview({ t, locale, items }: { t: Dictionary["faq"]; locale: Locale; items: FaqItem[] }) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="faq-title" className="cv-auto py-14 sm:py-20">
      <div className="page-container grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <SectionHeading id="faq-title" title={t.title} />
          <Link href={`/${locale}/faq`} className="mx-auto mt-6 flex w-fit items-center gap-1.5 font-semibold text-sky-700 hover:text-navy md:mx-0">
            {t.all}
            <ArrowRight className={`size-4 ${flipRtl}`} aria-hidden="true" />
          </Link>
        </div>
        <div className="divide-y divide-line rounded-2xl border border-line bg-white">
          {items.map((item, index) => (
            <details key={item.q} className="group" open={index === 0}>
              <summary className="flex min-h-16 items-center justify-between gap-4 px-5 py-4 text-lg font-semibold text-navy hover:bg-surface">
                {item.q}
                <ChevronDown className="size-5 shrink-0 text-sky-700 transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <p className="px-5 pb-5 text-ink-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/** With `page`, it is the body of the Contact page: the hero already carries the title, so the heading is for screen readers only. */
export async function ContactSection({ t, common, page = false }: { t: Dictionary["contact"]; common: Dictionary["common"]; page?: boolean }) {
  const contact = await getContact();
  const box = `${card} flex flex-col gap-4 p-6`;
  // Letterhead style: white icon on a sky square.
  const icon = "grid size-11 place-items-center rounded-lg bg-sky text-white";
  return (
    // The letterhead's top corner here and its bottom band in the footer frame the end of the page like the letterhead.
    <section id="contact" aria-labelledby="contact-title" className={`cv-auto relative overflow-hidden bg-surface pb-14 sm:pb-20 ${page ? "pt-14 sm:pt-20" : "pt-20 sm:pt-28"}`}>
      <LetterheadTop className={`pointer-events-none absolute end-0 top-0 h-auto w-[62%] sm:w-[46%] lg:w-[38%] ${flipRtl}`} />
      <div className="page-container relative">
        {page ? (
          <h2 id="contact-title" className="sr-only">
            {plain(t.title)}
          </h2>
        ) : (
          <SectionHeading id="contact-title" title={t.title} subtitle={t.subtitle} />
        )}
        <div className={`${page ? "" : "mt-10"} grid gap-5 md:grid-cols-3`}>
          <div className={box}>
            <span className={icon}><Phone className="size-5" aria-hidden="true" /></span>
            <h3 className="text-lg font-bold text-navy">{t.phone}</h3>
            <ul className="grid gap-2">
              {contact.phones.map((p) => (
                <li key={p.tel}>
                  <a href={`tel:${p.tel}`} className="text-xl font-bold text-navy hover:text-sky-700" dir="ltr">{p.display}</a>
                </li>
              ))}
            </ul>
            <p className="text-sm font-semibold text-success">{common.callUs}</p>
          </div>
          <div className={box}>
            <span className={icon}><MessageCircle className="size-5" aria-hidden="true" /></span>
            <h3 className="text-lg font-bold text-navy">{t.chatTitle}</h3>
            <p className="text-ink-muted">{t.chatText}</p>
            <div className="-mx-3"><ChatLinks t={common} /></div>
          </div>
          <div className={box}>
            <span className={icon}><MapPin className="size-5" aria-hidden="true" /></span>
            <h3 className="text-lg font-bold text-navy">{t.office}</h3>
            <address className="not-italic text-navy" dir="ltr">
              {contact.address.map((line) => (
                <span key={line} className="block">{line}</span>
              ))}
            </address>
            {contact.emails.map((email) => (
              <a key={email.address} href={`mailto:${email.address}`} className="inline-flex items-center gap-2 break-all text-sm text-ink-muted hover:text-navy">
                <Mail className="size-4 shrink-0" aria-hidden="true" />
                {email.address}
              </a>
            ))}
          </div>
        </div>
        {/* The office on a real map; a tap opens directions to it. */}
        <div className="mt-5">
          <OfficeMap title={t.office} openLabel={t.openMap} hint={t.mapHint} mapUrl={contact.mapUrl} address={contact.address} />
        </div>
      </div>
    </section>
  );
}
