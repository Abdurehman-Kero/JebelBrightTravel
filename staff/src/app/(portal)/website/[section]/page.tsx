import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getDictionary } from "@/i18n/get";
import { requireSession } from "@/lib/session";
import { SectionScreen, ViewOnSite } from "@/components/website/SectionScreen";
import { isWebsiteSection } from "@/components/website/sections";
import { PageHeader } from "@/components/ui/primitives";

type Props = { params: Promise<{ section: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section } = await params;
  if (!isWebsiteSection(section)) return {};
  const { t } = await getDictionary();
  return { title: t.website.sections[section].title };
}

// One kind of website content as a page of its own: after a refresh or from a link. From the Website screen it opens in a window instead
// (`../@modal`).
export default async function WebsiteSectionPage({ params }: Props) {
  await requireSession();
  const [{ section }, { t }] = await Promise.all([params, getDictionary()]);
  if (!isWebsiteSection(section)) notFound();

  return (
    <div data-record-page className="grid max-w-3xl grid-cols-1 gap-5 lg:gap-6">
      <Link href="/website" className="inline-flex min-h-11 w-fit items-center gap-2 font-semibold text-sky-700 hover:underline">
        <ArrowLeft className="size-4.5 rtl:-scale-x-100" aria-hidden="true" />
        {t.website.common.back}
      </Link>
      <PageHeader title={t.website.sections[section].title} subtitle={t.website.sections[section].text}>
        <ViewOnSite section={section} />
      </PageHeader>
      <SectionScreen section={section} />
    </div>
  );
}
