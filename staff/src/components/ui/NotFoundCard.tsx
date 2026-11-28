import Link from "next/link";
import type { Dictionary } from "@/i18n/dictionaries/en";

/** "This page does not exist", used inside the portal frame and on its own for addresses outside it. */
export function NotFoundCard({ t }: { t: Dictionary["notFound"] }) {
  return (
    <div className="mx-auto max-w-md rounded-3xl bg-white p-8 text-center shadow-card ring-1 ring-line">
      <h1 className="text-2xl font-bold text-navy">{t.title}</h1>
      <p className="mt-2 text-ink-muted">{t.text}</p>
      <Link href="/" className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-navy px-5 font-semibold text-white hover:bg-navy-800">
        {t.home}
      </Link>
    </div>
  );
}
