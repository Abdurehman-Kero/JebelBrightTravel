"use client";

import { useParams } from "next/navigation";

// Error boundaries are client components and cannot load dictionaries, so the few words live here.
const text: Record<string, { title: string; body: string; retry: string }> = {
  en: { title: "Something went wrong", body: "Please try again. If it keeps happening, call us and we will help.", retry: "Try again" },
  om: { title: "Rakkoon uumame", body: "Maaloo irra deebi'aa yaali. Yoo itti fufe, nu bilbilaa; ni gargaarra.", retry: "Irra deebi'i yaali" },
  am: { title: "ችግር ተፈጥሯል", body: "እባክዎ እንደገና ይሞክሩ። ችግሩ ከቀጠለ ይደውሉልን፣ እንረዳዎታለን።", retry: "እንደገና ይሞክሩ" },
  ar: { title: "حدث خطأ ما", body: "يرجى المحاولة مرة أخرى. إذا استمرت المشكلة، اتصل بنا وسنساعدك.", retry: "حاول مرة أخرى" },
  so: { title: "Wax baa khaldamay", body: "Fadlan isku day mar kale. Haddii ay sii socoto, na soo wac waan ku caawinaynaa.", retry: "Isku day mar kale" },
  ti: { title: "ጸገም ኣጋጢሙ", body: "በጃኹም ደጊምኩም ፈትኑ። እንተ ቐጺሉ ደውሉልና፣ ክንሕግዘኩም ኢና።", retry: "ደጊምካ ፈትን" },
};

export default function ErrorPage({ retry }: { retry: () => void }) {
  const { lang } = useParams<{ lang: string }>();
  const t = text[lang] ?? text.en;
  return (
    <main className="page-container py-24">
      <h1 className="text-3xl font-bold text-navy">{t.title}</h1>
      <p className="mt-3 text-ink-muted">{t.body}</p>
      <button type="button" onClick={() => retry()} className="mt-6 min-h-12 rounded-xl bg-navy px-5 font-semibold text-white">
        {t.retry}
      </button>
    </main>
  );
}
