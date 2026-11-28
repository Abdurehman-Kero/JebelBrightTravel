"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { hasLocale, LOCALE_COOKIE } from "@/i18n/config";

/**
 * The language pill's action: remembers the interface language. It only stores a harmless preference, so it needs no
 * permission check yet; every action that reads or changes data must check the signed-in user first (see AGENTS.md).
 * Once staff accounts exist, the choice is saved in the staff member's profile instead of a cookie.
 */
export async function setLanguage(formData: FormData) {
  const lang = formData.get("lang");
  if (typeof lang !== "string" || !hasLocale(lang)) return;
  (await cookies()).set(LOCALE_COOKIE, lang, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  revalidatePath("/", "layout");
}
