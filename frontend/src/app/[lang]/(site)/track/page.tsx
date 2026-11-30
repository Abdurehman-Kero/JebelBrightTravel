import type { Metadata } from "next";
import { Headset } from "lucide-react";
import { getContact } from "@/lib/contact";
import { getDepartures, pickText } from "@/lib/content";
import { getDictionary } from "@/i18n/dictionaries";
import { formatDate } from "@/i18n/format";
import { LetterheadTop } from "@/components/brand/Letterhead";
import { ChatLinks } from "@/components/site/ChatLinks";
import { TrackForm } from "@/components/track/TrackForm";
import { Accent } from "@/components/ui/Accent";
import { flipRtl } from "@/components/ui/styles";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  // A tool, not content for search results.
  return { title: t.common.trackBooking, description: t.track.subtitle, robots: { index: false } };
}

// Tracking page (milestone M1 preview). Static; the form only looks the sample booking up in the browser.
export default async function TrackPage() {
  const { locale, t } = await getDictionary();
  const { mainPhone } = await getContact();
  const first = (await getDepartures())[0];
  const sample = {
    reference: "JB-DEMO",
    phone: "+251 91 123 4567",
    // The demo booking is for the next departure, when there is one.
    title: [t.nav.umrah, first && pickText(first.level, locale), first && formatDate(first.date, locale)].filter(Boolean).join(" · "),
    sampleLabel: t.common.sample,
  };

  return (
    <section className="relative isolate overflow-hidden bg-surface pb-16 pt-8 sm:pb-24 sm:pt-12">
      <LetterheadTop className={`pointer-events-none absolute end-0 top-0 -z-10 h-auto w-[62%] sm:w-[46%] lg:w-[34%] ${flipRtl}`} />
      <div className="page-container">
        <div className="max-w-2xl pt-6 sm:pt-10">
          <p className="caps w-fit rounded-full bg-sky-50 px-4 py-1.5 text-xs font-semibold text-sky-700 ring-1 ring-sky-100 sm:text-sm">{t.common.trackBooking}</p>
          <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-navy sm:text-[2.6rem]">
            <Accent text={t.track.title} className="text-sky-600" />
          </h1>
          <p className="mt-3 text-lg text-ink-muted">{t.track.subtitle}</p>
        </div>

        <div className="mt-8 grid items-start gap-6 lg:mt-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-8">
          <TrackForm
            t={t.track}
            req={{ phone: t.request.phone, errors: { required: t.request.errors.required, phone: t.request.errors.phone } }}
            sample={sample}
            tel={mainPhone.tel}
            telLabel={mainPhone.display}
          />
          <aside className="rounded-3xl bg-white p-6 shadow-card ring-1 ring-line sm:p-8">
            <h2 className="flex items-center gap-2 text-xl font-bold text-navy">
              <Headset className="size-5 text-sky-700" aria-hidden="true" />
              {t.request.helpTitle}
            </h2>
            <div className="-mx-3 mt-3">
              <ChatLinks t={t.common} withCall />
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
