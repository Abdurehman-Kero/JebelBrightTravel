import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getDictionary } from "@/i18n/dictionaries";
import { LetterheadTop } from "@/components/brand/Letterhead";
import { ChatLinks } from "@/components/site/ChatLinks";
import { flipRtl } from "@/components/ui/styles";

export type LegalKind = "terms" | "privacy" | "refunds";

/** Placeholder pages must not appear in search results until they have real text. */
export async function legalMetadata(kind: LegalKind): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: t.footer[kind], robots: { index: false } };
}

/**
 * Terms, privacy and refund policy. The footer links to them, but their text is the owner's to provide (the plan
 * lists the refund and cancellation policy among the things we still need), so each page says honestly that it is
 * being prepared and offers a way to ask, instead of showing invented legal text or a "not found" error.
 */
export async function LegalPage({ kind }: { kind: LegalKind }) {
  const { locale, t } = await getDictionary();
  return (
    <section className="relative isolate overflow-hidden bg-surface pb-16 pt-8 sm:pb-24 sm:pt-12">
      <LetterheadTop className={`pointer-events-none absolute end-0 top-0 -z-10 h-auto w-[62%] sm:w-[46%] lg:w-[34%] ${flipRtl}`} />
      <div className="page-container">
        <div className="max-w-2xl pt-6 sm:pt-10">
          <p className="caps w-fit rounded-full bg-sky-50 px-4 py-1.5 text-xs font-semibold text-sky-700 ring-1 ring-sky-100 sm:text-sm">{t.legal.eyebrow}</p>
          <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-navy sm:text-[2.6rem]">{t.footer[kind]}</h1>
        </div>
        <div className="mt-8 grid max-w-3xl gap-6 rounded-3xl bg-white p-6 shadow-card ring-1 ring-line sm:p-8">
          <p className="text-lg text-navy">{t.legal.note}</p>
          <p className="text-ink-muted">{t.legal.help}</p>
          <div className="-mx-3">
            <ChatLinks t={t.common} withCall />
          </div>
          <Link href={`/${locale}`} className="inline-flex w-fit items-center gap-2 font-semibold text-sky-700 hover:text-navy">
            {t.notFound.home}
            <ArrowRight className={`size-4 ${flipRtl}`} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
