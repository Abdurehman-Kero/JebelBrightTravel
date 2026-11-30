import type { Metadata } from "next";
import { Camera, Headset, Moon, ShieldCheck } from "lucide-react";
import { galleryCategories, getGallery, pickText } from "@/lib/content";
import { localeInfo, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { fmt } from "@/i18n/format";
import { GalleryShell } from "@/components/gallery/GalleryShell";
import { TripVideos } from "@/components/home/TripVideos";
import { heroPhotos, PageHero, TrustBar } from "@/components/service/PageHero";
import { plain } from "@/components/ui/Accent";
import { ClosingStrip } from "@/components/umrah/UmrahSections";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getDictionary();
  return {
    title: plain(t.galleryPage.title),
    description: t.galleryPage.subtitle,
    alternates: {
      canonical: `/${locale}/gallery`,
      languages: { ...Object.fromEntries(locales.map((l) => [l, `/${l}/gallery`])), "x-default": "/en/gallery" },
    },
  };
}

// Gallery (owner request): photos from Umrah, Hajj, tours and the office, in categories, with a viewer. The photos are the
// published ones of the Staff Portal's Website > Gallery (uploaded there, with a caption per language, a category and a
// service); a change shows within seconds. The trip videos sit below the photos, so "see the trips" is one place.
export default async function GalleryPage() {
  const { locale, t } = await getDictionary();
  const g = t.galleryPage;

  const gallery = await getGallery();
  const photos = gallery.map((p) => ({
    id: p.id,
    image: p.image,
    title: pickText(p.caption, locale),
    category: p.category,
    categoryLabel: g.cats[p.category],
    service: p.service,
    position: p.position,
  }));
  // Only categories that have photos get a chip, so no filter ever shows an empty page.
  const categories = galleryCategories
    .map((id) => ({ id, label: g.cats[id], count: photos.filter((p) => p.category === id).length }))
    .filter((c) => c.count > 0);

  const trust = [
    { Icon: Camera, text: fmt(g.count, { n: photos.length }) },
    { Icon: ShieldCheck, text: t.umrah.trust.licensed },
    { Icon: Moon, text: t.umrah.trust.halal },
    { Icon: Headset, text: t.umrah.trust.support },
  ];

  return (
    <>
      <PageHero
        eyebrow={g.eyebrow}
        title={g.title}
        subtitle={g.subtitle}
        common={t.common}
        pageName={t.nav.gallery}
        locale={locale}
        primary={{ href: `/${locale}/request`, label: g.ask }}
        secondary={{ href: "#photos", label: g.allTitle.replace(/\*/g, "") }}
        slides={heroPhotos(["umrah", "hotels", "hajj", "flights"])}
      />
      <TrustBar items={trust} sampleLabel={t.common.sample} />
      {photos.length === 0 ? (
        <p id="photos" className="page-container py-20 text-center text-lg text-ink-muted">
          {g.empty}
        </p>
      ) : (
      <GalleryShell
        photos={photos}
        featuredIds={gallery.filter((p) => p.featured).map((p) => p.id)}
        categories={categories}
        labels={{
          filters: g.filters,
          all: g.all,
          featuredTitle: g.featuredTitle,
          featuredSubtitle: g.featuredSubtitle,
          allTitle: g.allTitle,
          allSubtitle: g.allSubtitle,
          open: g.open,
          close: g.close,
          prev: g.prev,
          next: g.next,
          position: g.position,
          ask: g.ask,
          empty: g.empty,
          browseTitle: g.browseTitle,
          browseSubtitle: g.browseSubtitle,
          fullscreen: g.fullscreen,
          exitFullscreen: g.exitFullscreen,
          thumbs: g.thumbs,
        }}
        lens={g.lens}
        requestHref={`/${locale}/request`}
        rtl={localeInfo[locale].dir === "rtl"}
      />
      )}
      <TripVideos t={t.videos} common={t.common} locale={locale} />
      <ClosingStrip t={{ title: g.ctaTitle, text: g.ctaText }} common={t.common} requestHref={`/${locale}/request`} />
    </>
  );
}
