import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Plus } from "lucide-react";
import { fmt } from "@/i18n/format";
import { getDictionary } from "@/i18n/get";
import { initialsOf } from "@/lib/session-state";
import { requireSession } from "@/lib/session";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { newBookingLabels } from "@/components/bookings/new-booking-labels";
import { NewBookingButton } from "@/components/bookings/NewBookingButton";
import { KeyRound } from "lucide-react";
import { InstallButton } from "@/components/shell/InstallButton";
import { LanguageSwitch } from "@/components/shell/LanguageSwitch";
import { menuFor } from "@/components/shell/nav";
import { Avatar, PageHeader } from "@/components/ui/primitives";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: t.menu.title };
}

// The phone's "More" tab: everything the bottom bar has no room for, and the interface language. (The sidebar has all
// of this on wide screens, but the page works there too.)
export default async function MenuPage() {
  const [{ locale, t }, { user }] = await Promise.all([getDictionary(), requireSession()]);
  const me = { name: user.name, initials: initialsOf(user.name), role: user.role, areas: user.areas };
  const heading = "mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-ink-muted";

  return (
    <div className="grid max-w-xl grid-cols-1 gap-6">
      <PageHeader title={t.menu.title} subtitle={fmt(t.menu.signedInAs, { name: me.name })} />

      <div className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line">
        <Avatar size="lg" initials={me.initials} />
        <div className="min-w-0">
          <p className="truncate font-semibold text-navy">{me.name}</p>
          <p className="text-sm text-ink-muted">{t.roles[me.role]}</p>
        </div>
      </div>

      <NewBookingButton t={newBookingLabels(t)} defaultLanguage={locale} label={t.common.newBooking} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-navy px-5 font-semibold text-white hover:bg-navy-800">
        <Plus className="size-5" aria-hidden="true" />
        {t.common.newBooking}
      </NewBookingButton>

      {menuFor(me).map(({ group, items }) => (
          <section key={group} aria-labelledby={`menu-${group}`}>
            <h2 id={`menu-${group}`} className={heading}>
              {t.nav.groups[group]}
            </h2>
            <ul className="divide-y divide-line overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line">
              {items.map(({ key, href, Icon }) => (
                <li key={key}>
                  <Link href={href} className="flex min-h-12 items-center gap-3 px-4 font-medium text-navy hover:bg-surface">
                    <Icon className="size-5 text-sky-700" aria-hidden="true" />
                    {t.nav[key]}
                    <ChevronRight className="ms-auto size-4 text-ink-muted rtl:-scale-x-100" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}

      <section aria-labelledby="menu-languages">
        <h2 id="menu-languages" className={heading}>
          {t.menu.languages}
        </h2>
        <LanguageSwitch locale={locale} label={t.menu.languages} chooseLabel={t.common.chooseLanguage} variant="list" />
      </section>

      <InstallButton label={t.common.installApp} tipIos={t.common.installTip} tipOther={t.common.installOther} variant="light" />

      <Link href="/password/change" className="flex min-h-11 w-full items-center gap-3 rounded-xl bg-white px-3 text-[0.95rem] font-medium text-navy shadow-card ring-1 ring-line hover:bg-surface">
        <KeyRound className="size-5 shrink-0 text-sky-700" aria-hidden="true" />
        {t.auth.password.link}
        <ChevronRight className="ms-auto size-4 text-ink-muted rtl:-scale-x-100" aria-hidden="true" />
      </Link>
      <SignOutButton label={t.auth.signOut} busyLabel={t.auth.signingOut} variant="light" />
    </div>
  );
}
