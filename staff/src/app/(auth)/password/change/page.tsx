import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getDictionary } from "@/i18n/get";
import { getSession } from "@/lib/session";
import { homeFor } from "@/lib/session-state";
import { ChangePasswordForm } from "@/components/auth/ChangePasswordForm";
import { PageHeader } from "@/components/ui/primitives";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: t.auth.password.title };
}

// Choosing a new password: required after a temporary one (the portal sends everyone here first), or on purpose from the
// menu. Without a finished sign-in there is nothing to change.
export default async function ChangePasswordPage() {
  const [{ t }, state] = await Promise.all([getDictionary(), getSession()]);
  if (state.status !== "needs-password-change" && state.status !== "ready") redirect(homeFor(state));

  return (
    <div className="grid grid-cols-1 gap-6">
      <PageHeader title={t.auth.password.title} subtitle={state.status === "ready" ? t.auth.password.subtitle : undefined} />
      <ChangePasswordForm t={t.auth} forced={state.status === "needs-password-change"} />
    </div>
  );
}
