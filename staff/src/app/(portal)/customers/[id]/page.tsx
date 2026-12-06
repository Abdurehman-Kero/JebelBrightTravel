import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getDictionary } from "@/i18n/get";
import { requireSession } from "@/lib/session";
import { CustomerScreen } from "@/components/office/CustomerScreen";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: t.nav.customers };
}

// A customer as a page of its own: opened from an Umrah departure, a link or a refresh. From the customers list it opens in a window
// instead (`../@modal`).
export default async function CustomerPage({ params }: Props) {
  await requireSession();
  const [{ id }, { t }] = await Promise.all([params, getDictionary()]);

  return (
    <div data-record-page className="grid max-w-6xl grid-cols-1 gap-5 lg:gap-6">
      <Link href="/customers" className="inline-flex min-h-11 w-fit items-center gap-2 font-semibold text-sky-700 hover:underline">
        <ArrowLeft className="size-4.5 rtl:-scale-x-100" aria-hidden="true" />
        {t.office.customers.back}
      </Link>
      <CustomerScreen id={id} />
    </div>
  );
}
