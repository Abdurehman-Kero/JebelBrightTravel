import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getDictionary } from "@/i18n/dictionaries";
import { getPageTexts } from "@/lib/content";
import { legalBlocks, legalBody, type LegalKind } from "@/lib/page-texts";
import { LetterheadTop } from "@/components/brand/Letterhead";
import { ChatLinks } from "@/components/site/ChatLinks";
import { flipRtl } from "@/components/ui/styles";

export type { LegalKind };

/** A page that has no text yet must not appear in search results; once staff have written it, it is a normal page. */
export async function legalMetadata(kind: LegalKind): Promise<Metadata> {
  const { locale, t } = await getDictionary();
  const written = legalBody(await getPageTexts(), kind, locale) !== null;
  return { title: t.footer[kind], ...(written ? {} : { robots: { index: false } }) };
}

/**
 * Terms, privacy and refund policy. Their text is the owner's to provide and is written in the Staff Portal (Website > Page texts),
 * in each language (English where a language has none). Until then each page says honestly that it is being prepared and offers a
 * way to ask, instead of showing invented legal text or a "not found" error. Plain text: a line starting with "## " is a heading.
 */
export async function LegalPage({ kind }: { kind: LegalKind }) {
  const { locale, t } = await getDictionary();
  const body = legalBody(await getPageTexts(), kind, locale);
  const blocks = body ? legalBlocks(body) : [];
  return (
    <section className="relative isolate overflow-hidden bg-surface pb-16 pt-8 sm:pb-24 sm:pt-12">
      <LetterheadTop className={`pointer-events-none absolute end-0 top-0 -z-10 h-auto w-[62%] sm:w-[46%] lg:w-[34%] ${flipRtl}`} />
      <div className="page-container">
        <div className="max-w-2xl pt-6 sm:pt-10">
          <p className="caps w-fit rounded-full bg-sky-50 px-4 py-1.5 text-xs font-semibold text-sky-700 ring-1 ring-sky-100 sm:text-sm">{t.legal.eyebrow}</p>
          <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-navy sm:text-[2.6rem]">{t.footer[kind]}</h1>
        </div>
        <div className="mt-8 grid max-w-3xl gap-6 rounded-3xl bg-white p-6 shadow-card ring-1 ring-line sm:p-8">
          {blocks.length > 0 ? (
            <div className="grid gap-4">
              {blocks.map((block, index) =>
                block.kind === "heading" ? (
                  <h2 key={index} className="mt-4 text-xl font-bold text-navy first:mt-0">
                    {block.text}
                  </h2>
                ) : (
                  <p key={index} className="whitespace-pre-line text-lg leading-relaxed text-ink-muted">
                    {block.text}
                  </p>
                ),
              )}
            </div>
          ) : (
            <>
              <p className="text-lg text-navy">{t.legal.note}</p>
              <p className="text-ink-muted">{t.legal.help}</p>
            </>
          )}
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
