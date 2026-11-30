import type { ReactNode } from "react";
import { getDictionary } from "@/i18n/get";
import { requireSession, staffApiGet } from "@/lib/session";
import { initialsOf } from "@/lib/session-state";
import { BottomNav } from "@/components/shell/BottomNav";
import { PopoverBehavior } from "@/components/shell/PopoverBehavior";
import { Sidebar } from "@/components/shell/Sidebar";
import { Topbar, type Notification } from "@/components/shell/Topbar";
import type { TodayData } from "@/components/bookings/types";

// The frame around every screen: sidebar (wide screens), top bar, the content, and the bottom bar (phones).
export default async function PortalLayout({ children }: { children: ReactNode }) {
  const [{ locale, t }, { user }] = await Promise.all([getDictionary(), requireSession()]);
  const me = { name: user.name, initials: initialsOf(user.name), role: user.role, areas: user.areas };
  // What is waiting in the Inbox (requests nobody has priced yet, plus unhandled messages), the real number.
  const [counts, today] = await Promise.all([staffApiGet<{ waiting: number }>("/api/staff/inbox/counts"), staffApiGet<TodayData>("/api/staff/bookings/today")]);
  const inboxCount = counts?.waiting ?? 0;
  // The bell: this person's own requests waiting for a price and prices that expire today.
  const notifications: Notification[] = (today?.tasks ?? [])
    .filter((task) => task.kind === "price" || task.kind === "priceExpiring")
    .slice(0, 6)
    .map((task) => ({ id: `${task.kind}-${task.reference}`, key: task.kind === "price" ? "request" : "expiring", ref: task.reference }));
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
        <Topbar t={t} notifications={notifications} />
        <main id="content" className="flex-1 px-4 pb-[calc(var(--bottom-bar-h)+env(safe-area-inset-bottom)+1.5rem)] pt-6 sm:px-6 lg:px-8 lg:pb-12 lg:pt-8">
          {children}
        </main>
      </div>
      <BottomNav t={t} inboxCount={inboxCount} />
      <PopoverBehavior />
    </div>
  );
}
