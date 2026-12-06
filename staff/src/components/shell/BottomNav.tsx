import { ChevronDown, Menu } from "lucide-react";
import { ChatBadge } from "@/components/chat/ChatBadge";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { NavItem } from "./NavItem";
import { bottomBarKeys, navGroups } from "./nav";

/**
 * Phones: the places staff use all day (`bottomBarKeys`, the same for every role), in the thumb's reach. "More" opens the
 * Menu page with everything else for the signed-in role and the language choice. The sidebar takes over from `lg`.
 */
export function BottomNav({ t, inboxCount, chatUnread }: { t: Dictionary; inboxCount: number; chatUnread: number }) {
  const all = navGroups.flatMap((group) => group.items);
  const items = [
    ...bottomBarKeys.map((key) => {
      const { href, Icon } = all.find((item) => item.key === key)!;
      return { href, label: t.nav[key], Icon, badge: key === "inbox" ? inboxCount : 0 };
    }),
    { href: "/menu", label: t.nav.more, Icon: Menu, badge: 0 },
  ];
  return (
    <>
      <input id="bottom-nav-hide" type="checkbox" className="sr-only lg:hidden" />
      <div className="bottom-nav fixed inset-x-0 bottom-0 z-30 lg:hidden">
        <div className="bottom-nav-body relative border-t border-line bg-white pb-[env(safe-area-inset-bottom)]">
          <label
            htmlFor="bottom-nav-hide"
            className="bottom-nav-tab absolute bottom-full left-1/2 grid h-6 w-12 -translate-x-1/2 cursor-pointer place-items-center rounded-t-lg border border-b-0 border-line bg-white text-ink-muted"
          >
            <span className="sr-only">{t.nav.toggleBar}</span>
            <ChevronDown className="bottom-nav-chevron size-4 transition-transform" aria-hidden="true" />
          </label>
          <nav aria-label={t.nav.quick}>
            <ul className="grid grid-cols-5">
              {items.map(({ href, label, Icon, badge }) => (
                <li key={href}>
                  <NavItem
                    href={href}
                    className="relative flex h-[var(--bottom-bar-h)] flex-col items-center justify-center gap-0.5 text-[0.65rem] font-semibold leading-none text-ink-muted"
                    activeClassName="text-navy before:absolute before:inset-x-6 before:top-0 before:h-0.5 before:rounded-b-full before:bg-sky"
                  >
                    <span className="relative">
                      <Icon className="size-5" aria-hidden="true" />
                      {badge ? (
                        <span className="absolute -top-1.5 -end-3 rounded-full bg-sky px-1 text-[0.6rem] font-bold leading-3.5 text-navy" dir="ltr">
                          {badge}
                        </span>
                      ) : null}
                      {href === "/chat" && <ChatBadge initial={chatUnread} label={t.chat.unreadCount} className="absolute -top-1.5 -end-3 rounded-full bg-sky px-1 text-[0.6rem] font-bold leading-3.5 text-navy" />}
                    </span>
                    {label}
                  </NavItem>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </>
  );
}
