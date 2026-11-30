import Image from "next/image";
import type { ReactNode } from "react";
import logo from "@/assets/brand/logo-reverse.png";
import { getDictionary } from "@/i18n/get";
import { LanguageSwitch } from "@/components/shell/LanguageSwitch";
import { PopoverBehavior } from "@/components/shell/PopoverBehavior";

// The frame of the screens before the portal opens (sign-in, choosing a password): navy, the logo, one
// white card, the language pill at the bottom. No navigation: nothing here may be reached without finishing the sign-in.
export default async function AuthLayout({ children }: { children: ReactNode }) {
  const { locale, t } = await getDictionary();
  return (
    <div className="grid grid-cols-1 min-h-dvh grid-rows-[auto_1fr_auto] bg-navy-950 px-4 pb-6 pt-8 sm:px-6">
      <header className="mx-auto w-full max-w-md">
        <Image src={logo} alt={t.common.portal} priority className="h-16 w-auto" />
      </header>
      <main id="content" className="mx-auto grid grid-cols-1 w-full max-w-md content-center py-8">
        <div className="rounded-3xl bg-white p-6 shadow-pop sm:p-8">{children}</div>
      </main>
      <footer className="mx-auto grid grid-cols-1 w-full max-w-md gap-4">
        <p className="text-sm text-on-navy">{t.auth.signIn.footer}</p>
        <LanguageSwitch locale={locale} label={t.common.language} chooseLabel={t.common.chooseLanguage} variant="pill" />
      </footer>
      <PopoverBehavior />
    </div>
  );
}
