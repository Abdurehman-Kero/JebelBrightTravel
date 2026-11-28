import Image from "next/image";
import Link from "next/link";
import logo from "@/assets/brand/logo-reverse.png";
import { Avatar } from "@/components/ui/primitives";
import type { Staff } from "@/data/types";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { LanguageSwitch } from "./LanguageSwitch";
import { NavItem } from "./NavItem";
import { navGroups } from "./nav";

/**
 * The navigation for wide screens: navy, with the owner's reverse logo, the three groups of the plan, the language
 * pill and the signed-in person at the bottom. On phones the bottom bar and the Menu page replace it.
 */
export function Sidebar({ t, locale, me, inboxCount }: { t: Dictionary; locale: Locale; me: Staff; inboxCount: number }) {
  const item =
    "relative flex min-h-11 items-center gap-3 rounded-xl px-3 text-[0.95rem] font-medium text-on-navy transition-colors hover:bg-white/5 hover:text-white";
  const active = "bg-white/10 text-white before:absolute before:inset-y-2.5 before:start-0 before:w-1 before:rounded-full before:bg-sky [&>svg]:text-sky";

  return (
    <aside className="hidden lg:block">
      <div className="sticky top-0 flex h-dvh flex-col bg-navy-950">
        <div className="px-6 pb-3 pt-6">
          <Link href="/" aria-label={t.common.portal} className="block w-fit rounded-lg">
            <Image src={logo} alt="" priority className="h-[3.25rem] w-auto" />
          </Link>
          <p className="caps mt-3 text-[0.7rem] font-semibold text-sky">{t.meta.title}</p>
        </div>

        <nav aria-label={t.nav.main} className="flex-1 overflow-y-auto px-3 pb-4">
          {navGroups.map(({ group, items }) => (
            <div key={group}>
              <p className="caps px-3 pb-1.5 pt-5 text-[0.7rem] font-semibold text-on-navy/60">{t.nav.groups[group]}</p>
              <ul className="grid gap-0.5">
                {items.map(({ key, href, Icon }) => (
                  <li key={key}>
                    <NavItem href={href} className={item} activeClassName={active}>
                      <Icon className="size-5 shrink-0" aria-hidden="true" />
                      {t.nav[key]}
                      {key === "inbox" && inboxCount > 0 && (
                        <span className="ms-auto rounded-full bg-sky px-2 py-0.5 text-xs font-bold text-navy" dir="ltr">
                          {inboxCount}
                        </span>
                      )}
                    </NavItem>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 p-4">
          <LanguageSwitch locale={locale} label={t.common.language} chooseLabel={t.common.chooseLanguage} variant="pill" />
          <div className="mt-4 flex items-center gap-3">
            <Avatar initials={me.initials} onDark />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{me.name}</p>
              <p className="text-xs text-on-navy">{t.roles[me.role]}</p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
