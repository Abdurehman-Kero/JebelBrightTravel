import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { accessText, canAccess } from "@jebel/shared";
import { getDictionary } from "@/i18n/get";
import { requireSession, staffApiGet } from "@/lib/session";
import { StaffAdminPanel } from "@/components/staff/StaffAdminPanel";
import type { Person } from "@/components/staff/types";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: t.staffAdmin.title };
}

// Settings (the CEO's): who works here and what each of them can open. A person without the settings area gets the same
// "not found" as a made-up address. The list is read on the server with the CEO's session; the panel then follows the changes.
// The title is the panel's banner (the owner's design), so there is no page header here.
export default async function SettingsPage() {
  const [{ locale, t }, { user }] = await Promise.all([getDictionary(), requireSession()]);
  if (!canAccess(user, "settings")) notFound();
  const people = (await staffApiGet<Person[]>("/api/staff/admin/staff")) ?? [];

  return (
    <div className="max-w-[80rem]">
      <StaffAdminPanel t={{ staffAdmin: t.staffAdmin, roles: t.roles, auth: { errors: t.auth.errors } }} locale={locale} areaText={accessText[locale].areas} initial={people} selfId={user.id} />
    </div>
  );
}
