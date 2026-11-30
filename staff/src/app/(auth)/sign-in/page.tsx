import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getDictionary } from "@/i18n/get";
import { getSession } from "@/lib/session";
import { homeFor } from "@/lib/session-state";
import { SignInForm } from "@/components/auth/SignInForm";
import { PageHeader } from "@/components/ui/primitives";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: t.auth.signIn.title };
}

// Email and password. Someone who is already signed in is sent on.
export default async function SignInPage({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  const [{ t }, state, { e }] = await Promise.all([getDictionary(), getSession(), searchParams]);
  if (state.status === "ready" || state.status === "needs-password-change") redirect(homeFor(state));

  return (
    <div className="grid grid-cols-1 gap-6">
      <PageHeader title={t.auth.signIn.title} subtitle={t.auth.signIn.subtitle} />
      <SignInForm t={t.auth} notice={e === "unavailable" || state.status === "unavailable" ? t.auth.errors.unavailable : undefined} />
    </div>
  );
}
