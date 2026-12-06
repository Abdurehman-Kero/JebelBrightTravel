import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SectionScreen, ViewOnSite } from "@/components/website/SectionScreen";
import { isWebsiteSection } from "@/components/website/sections";
import { getDictionary } from "@/i18n/get";
import { requireSession } from "@/lib/session";

type Props = { params: Promise<{ section: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section } = await params;
  if (!isWebsiteSection(section)) return {};
  const { t } = await getDictionary();
  return { title: t.website.sections[section].title };
}

// One kind of website content opened from the Website screen: the same screen as its own page, inside the window.
export default async function WebsiteWindowPage({ params }: Props) {
  await requireSession();
  const [{ section }, { t }] = await Promise.all([params, getDictionary()]);
  if (!isWebsiteSection(section)) notFound();

  return (
    <div className="grid grid-cols-1 gap-5">
      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:[&>a]:shrink-0">
        <p className="min-w-0 max-w-xl text-night-soft">{t.website.sections[section].text}</p>
        <ViewOnSite section={section} />
      </div>
      <SectionScreen section={section} />
    </div>
  );
}
