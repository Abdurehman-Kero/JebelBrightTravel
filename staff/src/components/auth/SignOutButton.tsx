"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut } from "lucide-react";
import { postJson } from "./api";

const looks = {
  /** In the navy sidebar. */
  dark: "text-on-navy hover:bg-white/5 hover:text-white",
  /** On the Menu page. */
  light: "bg-white text-navy shadow-card ring-1 ring-line hover:bg-surface",
} as const;

/** Ends this browser's session (the API deletes it and clears the cookie), then shows the sign-in page. */
export function SignOutButton({ label, busyLabel, variant }: { label: string; busyLabel: string; variant: keyof typeof looks }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function signOut() {
    setBusy(true);
    await postJson("/api/staff/auth/sign-out");
    router.replace("/sign-in");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={signOut}
      disabled={busy}
      className={`flex w-full items-center gap-3 rounded-xl px-3 text-[0.95rem] font-medium transition-colors disabled:opacity-60 ${variant === "dark" ? "min-h-10" : "min-h-11"} ${looks[variant]}`}
    >
      <LogOut className="size-5 shrink-0 rtl:-scale-x-100" aria-hidden="true" />
      {busy ? busyLabel : label}
    </button>
  );
}
