import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Plus } from "lucide-react";
import { getDictionary } from "@/i18n/get";
import { isModuleSlug, moduleSlugs, navGroups } from "@/components/shell/nav";
import { Card, PageHeader } from "@/components/ui/primitives";

type Props = { params: Promise<{ module: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { module: slug } = await params;
  if (!isModuleSlug(slug)) return {};
  const { t } = await getDictionary();
  const key = moduleSlugs[slug];
  return { title: key === "newBooking" ? t.common.newBooking : t.nav[key] };
}

// The screens that are not built yet. Each one says what it will do and in which milestone (docs/plan/04-staff-portal.md),
// so the navigation can be tried end to end.
export default async function ModulePage({ params }: Props) {
  const { module: slug } = await params;
  if (!isModuleSlug(slug)) notFound();

  const { t } = await getDictionary();
  const key = moduleSlugs[slug];
  const item = t.modules.items[key];
  const Icon = navGroups.flatMap((g) => g.items).find((i) => i.key === key)?.Icon ?? Plus;

  return (
    <div className="grid grid-cols-1 gap-5 lg:gap-6">
      <PageHeader title={key === "newBooking" ? t.common.newBooking : t.nav[key]} />
      <Card className="max-w-2xl p-6 sm:p-8">
        <span className="grid size-12 place-items-center rounded-2xl bg-sky-50 text-sky-700">
          <Icon className="size-6" aria-hidden="true" />
        </span>
        <p className="mt-5 text-ink-muted">{t.modules.intro}</p>
        <p className="mt-2 text-lg text-navy">{item.text}</p>
        <dl className="mt-5">
          <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">{t.modules.planned}</dt>
          <dd className="mt-1 font-semibold text-navy">{item.when}</dd>
        </dl>
        <Link href="/" className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-navy px-5 font-semibold text-white hover:bg-navy-800">
          {t.modules.back}
        </Link>
      </Card>
    </div>
  );
}
