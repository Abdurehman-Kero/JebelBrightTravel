import { getDictionary } from "@/i18n/get";
import { NotFoundCard } from "@/components/ui/NotFoundCard";

// Addresses outside the portal frame (the screens inside it show the same card within the frame, see (portal)/not-found.tsx).
export default async function NotFound() {
  const { t } = await getDictionary();
  return (
    <main className="grid grid-cols-1 min-h-dvh place-items-center px-4">
      <NotFoundCard t={t.notFound} />
    </main>
  );
}
