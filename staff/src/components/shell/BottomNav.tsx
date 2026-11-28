import { ClipboardList, Inbox, LayoutDashboard, Menu } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { NavItem } from "./NavItem";

/**
 * Phones: the four places staff use all day, in the thumb's reach. "More" opens the Menu page with everything else and
 * the language choice. The sidebar takes over from `lg`.
 */
export function BottomNav({ t, inboxCount }: { t: Dictionary; inboxCount: number }) {
  const items = [
    { href: "/", label: t.nav.today, Icon: LayoutDashboard },
    { href: "/inbox", label: t.nav.inbox, Icon: Inbox, badge: inboxCount },
    { href: "/bookings", label: t.nav.bookings, Icon: ClipboardList },
    { href: "/menu", label: t.nav.more, Icon: Menu },
  ];
  return (
    <nav aria-label={t.nav.quick} className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
      <ul className="grid grid-cols-4">
        {items.map(({ href, label, Icon, badge }) => (
          <li key={href}>
            <NavItem
              href={href}
              className="relative flex h-[var(--bottom-bar-h)] flex-col items-center justify-center gap-1 text-[0.72rem] font-semibold text-ink-muted"
              activeClassName="text-navy before:absolute before:inset-x-6 before:top-0 before:h-1 before:rounded-b-full before:bg-sky"
            >
              <span className="relative">
                <Icon className="size-6" aria-hidden="true" />
                {badge ? (
                  <span className="absolute -top-1.5 -end-3 rounded-full bg-sky px-1.5 text-[0.65rem] font-bold leading-4 text-navy" dir="ltr">
                    {badge}
                  </span>
                ) : null}
              </span>
              {label}
            </NavItem>
          </li>
        ))}
      </ul>
    </nav>
  );
}
