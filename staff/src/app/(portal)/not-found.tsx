import { getDictionary } from "@/i18n/get";
import { NotFoundCard } from "@/components/ui/NotFoundCard";

// A booking or screen that does not exist, shown inside the frame so the navigation stays at hand.
export default async function PortalNotFound() {
  const { t } = await getDictionary();
  return (
    <div className="pt-4 lg:pt-12">
      <NotFoundCard t={t.notFound} />
    </div>
  );
}
