import type { Metadata } from "next";
import { Headset } from "lucide-react";
import { locales, localeInfo } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getContact } from "@/lib/contact";
import { LetterheadTop } from "@/components/brand/Letterhead";
import { RequestForm } from "@/components/request/RequestForm";
import { ChatLinks } from "@/components/site/ChatLinks";
import { Accent, plain } from "@/components/ui/Accent";
import { flipRtl } from "@/components/ui/styles";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getDictionary();
  return {
    title: plain(t.request.title),
    description: t.request.subtitle,
    alternates: {
      canonical: `/${locale}/request`,
      languages: { ...Object.fromEntries(locales.map((l) => [l, `/${l}/request`])), "x-default": "/en/request" },
    },
  };
}

// Request page. Static: the form reads ?service= and ?details= in the browser after load, and sends the request to our own API, where staff
// see it in the Staff Portal's Inbox.
export default async function RequestPage() {
  const { locale, t } = await getDictionary();
  const contact = await getContact();
  const r = t.request;

  const services = [
    { value: "umrah", label: t.nav.umrah },
    { value: "hajj", label: t.nav.hajj },
    { value: "flights", label: t.services.items.flights.title },
    { value: "visas", label: t.nav.visas },
    { value: "tours", label: t.services.items.tours.title },
    { value: "hotels", label: t.services.items.hotels.title },
    { value: "transport", label: t.services.items.transport.title },
  ];
  // The hero's example sentences double as placeholders for the services that have one.
  const slides = t.hero.slides;
  const examples: Record<string, string> = {
    umrah: slides.umrah.example,
    hajj: slides.hajj.example,
    visas: slides.visa.example,
    flights: slides.flights.example,
    hotels: slides.hotels.example,
  };
  const languages = locales.map((l) => ({ value: l, label: localeInfo[l].nativeName }));

  const next = [r.n1, r.n2, r.n3];

  return (
    <section className="relative isolate overflow-hidden bg-surface pb-16 pt-8 sm:pb-24 sm:pt-12">
      <LetterheadTop className={`pointer-events-none absolute end-0 top-0 -z-10 h-auto w-[62%] sm:w-[46%] lg:w-[34%] ${flipRtl}`} />
      <div className="page-container">
        <div className="max-w-2xl pt-6 sm:pt-10">
          <p className="caps w-fit rounded-full bg-sky-50 px-4 py-1.5 text-xs font-semibold text-sky-700 ring-1 ring-sky-100 sm:text-sm">{r.eyebrow}</p>
          <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-navy sm:text-[2.6rem]">
            <Accent text={r.title} className="text-sky-600" />
          </h1>
          <p className="mt-3 text-lg text-ink-muted">{r.subtitle}</p>
        </div>

        <div className="mt-8 grid items-start gap-6 lg:mt-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-8">
          <RequestForm
            t={r}
            services={services}
            languages={languages}
            examples={examples}
            defaultLanguage={locale}
            contact={{ tel: contact.mainPhone.tel }}
          />

          <aside className="grid gap-6">
            <div className="rounded-3xl bg-navy p-6 text-white sm:p-8">
              <h2 className="text-xl font-bold">{r.nextTitle}</h2>
              <ol className="mt-5 grid gap-4">
                {next.map((text, i) => (
                  <li key={text} className="flex items-center gap-4">
                    <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl bg-sky font-bold text-navy">
                      {i + 1}
                    </span>
                    <span className="font-medium">{text}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="rounded-3xl bg-white p-6 shadow-card ring-1 ring-line sm:p-8">
              <h2 className="flex items-center gap-2 text-xl font-bold text-navy">
                <Headset className="size-5 text-sky-700" aria-hidden="true" />
                {r.helpTitle}
              </h2>
              <div className="-mx-3 mt-3">
                <ChatLinks t={t.common} withCall />
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
