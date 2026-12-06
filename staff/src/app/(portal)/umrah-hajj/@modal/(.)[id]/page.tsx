import type { Metadata } from "next";
import { DepartureScreen } from "@/components/office/DepartureScreen";
import { getDictionary } from "@/i18n/get";
import { requireSession } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: t.nav.umrahHajj };
}

// A departure opened from the Umrah & Hajj screen: the same screen as its own page, inside the window over the departures.
export default async function DepartureWindowPage({ params }: { params: Promise<{ id: string }> }) {
  await requireSession();
  const { id } = await params;
  return (
    <div className="grid grid-cols-1 gap-5">
      <DepartureScreen id={id} />
    </div>
  );
}
