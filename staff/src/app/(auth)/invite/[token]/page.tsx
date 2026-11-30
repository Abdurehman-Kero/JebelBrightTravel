import type { Metadata } from "next";
import Link from "next/link";
import { CircleAlert, Check } from "lucide-react";
import { accessSummary, accessText } from "@jebel/shared";
import { getDictionary } from "@/i18n/get";
import { fmt } from "@/i18n/format";
import { API_ORIGIN } from "@/lib/session";
import type { StaffArea, StaffRole } from "@/lib/session-state";
import { AcceptInviteForm } from "@/components/auth/AcceptInviteForm";
import { PageHeader } from "@/components/ui/primitives";

type Props = { params: Promise<{ token: string }> };
type Invite = { name: string; email: string; role: StaffRole; areas: StaffArea[]; language: string };

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: t.invite.title };
}

/** Who the link is for, or null when it is unknown, used, expired or the account was deactivated (the API answers 404 for all of these). */
async function readInvite(token: string): Promise<Invite | null> {
  try {
    const response = await fetch(`${API_ORIGIN}/api/staff/auth/invite/${encodeURIComponent(token)}`, { cache: "no-store", signal: AbortSignal.timeout(5000) });
    return response.ok ? ((await response.json()) as Invite) : null;
  } catch {
    return null;
  }
}

// The page a new person lands on from the email: who they are, what their account can open, and one form to choose their own
// password. Not signed in yet, so it is public (proxy.ts); the link is the secret, and it works once.
export default async function InvitePage({ params }: Props) {
  const [{ locale, t }, { token }] = await Promise.all([getDictionary(), params]);
  const invite = await readInvite(token);

  if (!invite) {
    return (
      <div className="grid grid-cols-1 gap-6">
        <PageHeader title={t.invite.invalidTitle} />
        <p className="flex items-start gap-3 rounded-xl bg-warning-50 px-4 py-3 text-warning">
          <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          {t.invite.invalidText}
        </p>
        <Link href="/sign-in" className="inline-flex min-h-12 items-center justify-center rounded-xl bg-navy px-5 font-semibold text-white hover:bg-navy-800">
          {t.invite.toSignIn}
        </Link>
      </div>
    );
  }

  const text = accessText[locale];
  const open = accessSummary(locale, invite);
  return (
    <div className="grid grid-cols-1 gap-6">
      <PageHeader title={t.invite.title} subtitle={fmt(t.invite.hello, { name: invite.name })} />
      <p className="text-ink-muted">{t.invite.intro}</p>

      <section aria-labelledby="invite-role" className="rounded-2xl bg-surface p-4">
        <h2 id="invite-role" className="font-bold text-navy">
          {fmt(t.invite.youAre, { role: text.roles[invite.role].name })}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">{text.roles[invite.role].description}</p>
        <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-ink-muted">{t.invite.canOpen}</p>
        <ul className="mt-1.5 grid grid-cols-1 gap-1.5">
          {open.map((entry) => (
            <li key={entry.name} className="flex items-start gap-2 text-sm">
              <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
              <span>
                <span className="font-semibold text-navy">{entry.name}</span>
                <span className="text-ink-muted"> · {entry.hint}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <AcceptInviteForm t={{ invite: t.invite, auth: t.auth }} token={token} email={invite.email} />
    </div>
  );
}
