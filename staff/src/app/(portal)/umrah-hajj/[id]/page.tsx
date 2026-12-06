import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getDictionary } from "@/i18n/get";
import { requireSession } from "@/lib/session";
import { DepartureScreen } from "@/components/office/DepartureScreen";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: t.nav.umrahHajj };
}

// A departure as a page of its own: opened from Reports, a link or a refresh. From the Umrah & Hajj screen it opens in a window instead
// (`../@modal`).
export default async function DeparturePage({ params }: Props) {
  await requireSession();
  const [{ id }, { t }] = await Promise.all([params, getDictionary()]);

  return (
    <div data-record-page className="grid max-w-[52rem] grid-cols-1 gap-5">
      <Link href="/umrah-hajj" className="inline-flex min-h-11 w-fit items-center gap-2 font-semibold text-sky-700 hover:underline">
        <ArrowLeft className="size-4.5 rtl:-scale-x-100" aria-hidden="true" />
        {t.office.departures.back}
      </Link>
      <DepartureScreen id={id} />
    </div>
  );
}
