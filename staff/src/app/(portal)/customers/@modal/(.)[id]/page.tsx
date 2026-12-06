import type { Metadata } from "next";
import { CustomerScreen } from "@/components/office/CustomerScreen";
import { getDictionary } from "@/i18n/get";
import { requireSession } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: t.nav.customers };
}

// A customer opened from the customers tab: the same screen as their own page, inside the window over the list.
export default async function CustomerWindowPage({ params }: { params: Promise<{ id: string }> }) {
  await requireSession();
  const { id } = await params;
  return (
    <div className="grid grid-cols-1 gap-5 lg:gap-6">
      <CustomerScreen id={id} />
    </div>
  );
}
