import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { agency } from "@/content/agency";
import { getDictionary } from "@/i18n/dictionaries";
import { getContact } from "@/lib/contact";
import { getTours, pickText } from "@/lib/content";
import { breadcrumbJsonLd, jsonLdText, pageMetadata } from "@/lib/seo";
import { flipRtl, swipeItem, swipeRow } from "@/components/ui/styles";
import { TourCard } from "@/components/tours/TourCard";
import { TourDetail } from "@/components/tours/TourDetail";
import { relatedTours, tourPath } from "@/components/tours/tour-format";

type Props = { params: Promise<{ slug: string }> };

// The package's address is read before anything is drawn, on purpose: every package is built ahead (below), so a click gets a
// finished page instead of an empty frame. Only the very first visit of a package added after the build waits while it is made;
// a wrong address ends on the "not found" page.
export const instant = false;

/** Every package is built ahead; one added later in the Staff Portal is built on its first visit. */
export async function generateStaticParams() {
  const { tours } = await getTours();
  // Next needs at least one address to check the page with; while the API cannot be reached it is one that does not exist.
  return tours.length > 0 ? tours.map((tour) => ({ slug: tour.slug })) : [{ slug: "unavailable" }];
}

const find = async (slug: string) => {
  const { tours } = await getTours();
  return { tours, tour: tours.find((item) => item.slug === slug) };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { locale } = await getDictionary();
  const { tour } = await find(slug);
  if (!tour) return {};
  return pageMetadata({ locale, path: tourPath(slug), title: `${pickText(tour.title, locale)} | ${agency.name}`, description: pickText(tour.text, locale) });
}

// One tour package: everything about it and the way to ask for it, then other journeys. No price (decision D1).
export default async function TourPage({ params }: Props) {
  const { slug } = await params;
  const { locale, t } = await getDictionary();
  const { tours, tour } = await find(slug);
  if (!tour) notFound();
  const related = relatedTours(tours, tour);
  const crumbs = breadcrumbJsonLd(locale, t.common.home, pickText(tour.title, locale), { name: t.nav.tours, path: "/tours" });
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText(crumbs) }} />
      <TourDetail tour={tour} t={t.tours} common={t.common} locale={locale} contact={await getContact()} pageName={t.nav.tours} />
      {related.length > 0 && (
        <section aria-labelledby="related-title" className="cv-auto bg-surface py-12 sm:py-16">
          <div className="page-container">
            <div className="flex items-end justify-between gap-4">
              <h2 id="related-title" className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
                {t.tours.detail.related}
              </h2>
              <Link href={`/${locale}/tours`} className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-sky-700 hover:text-navy sm:text-base">
                {t.tours.detail.all}
                <ArrowRight className={`size-4 ${flipRtl}`} aria-hidden="true" />
              </Link>
            </div>
            <ul className={`mt-6 ${swipeRow}`}>
              {related.map((item) => (
                <li key={item.id} className={swipeItem}>
                  <TourCard tour={item} t={t.tours} common={t.common} locale={locale} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
