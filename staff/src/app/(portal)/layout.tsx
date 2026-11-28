import type { ReactNode } from "react";
import { Info } from "lucide-react";
import { inbox, ME, staff } from "@/data/sample";
import { getDictionary } from "@/i18n/get";
import { BottomNav } from "@/components/shell/BottomNav";
import { PopoverBehavior } from "@/components/shell/PopoverBehavior";
import { Sidebar } from "@/components/shell/Sidebar";
import { Topbar } from "@/components/shell/Topbar";

// The frame around every screen: sidebar (wide screens), top bar, a banner that says this is a preview, the content,
// and the bottom bar (phones).
export default async function PortalLayout({ children }: { children: ReactNode }) {
  const { locale, t } = await getDictionary();
  const me = staff[ME];
  const inboxCount = inbox.length;
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-navy focus:px-4 focus:py-2 focus:text-white"
      >
        {t.common.skip}
      </a>
      <Sidebar t={t} locale={locale} me={me} inboxCount={inboxCount} />
      <div className="flex min-w-0 flex-col">
        <Topbar t={t} />
        <p className="flex items-center gap-2 border-b border-sky-100 bg-sky-50 px-4 py-2 text-sm text-sky-700 sm:px-6 lg:px-8">
          <Info className="size-4 shrink-0" aria-hidden="true" />
          {t.common.preview}
        </p>
        <main id="content" className="flex-1 px-4 pb-[calc(var(--bottom-bar-h)+env(safe-area-inset-bottom)+1.5rem)] pt-6 sm:px-6 lg:px-8 lg:pb-12 lg:pt-8">
          {children}
        </main>
      </div>
      <BottomNav t={t} inboxCount={inboxCount} />
      <PopoverBehavior />
    </div>
  );
}
