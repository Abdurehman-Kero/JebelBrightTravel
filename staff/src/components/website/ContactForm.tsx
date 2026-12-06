"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Plus, X } from "lucide-react";
import { Field, fieldClass } from "@/components/ui/Field";
import { Card } from "@/components/ui/primitives";
import { requestJson, websiteErrorMessage } from "@/components/auth/api";
import { buttonOutline, buttonQuiet } from "@/components/staff/styles";
import { FormFooter } from "./Controls";
import { TextFields } from "./TextFields";
import { cleanTexts, emptyTexts, socialKeys, type SiteAddress, type SiteDetails, type SiteEmail, type SitePhone, type SocialKey, type Texts, type WebsiteLabels } from "./types";

type Values = { phones: SitePhone[]; emails: SiteEmail[]; address: string; place: Pick<SiteAddress, "city" | "country">; mapUrl: string; hours: Texts; socials: Record<SocialKey, string>; license: string };
/** The address as the lines people typed, without empty ones. */
const toLines = (text: string) => text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
const socialNames: Record<SocialKey, string> = { facebook: "Facebook", instagram: "Instagram", youtube: "YouTube", tiktok: "TikTok", telegram: "Telegram", x: "X" };
const fromSite = (site: SiteDetails): Values => ({
  phones: site.phones.map((phone) => ({ ...phone })),
  emails: site.emails.map((email) => ({ ...email })),
  address: site.address?.lines.join("\n") ?? "",
  place: { city: site.address?.city, country: site.address?.country },
  mapUrl: site.mapUrl ?? "",
  hours: site.hours ? { ...site.hours } : emptyTexts(),
  socials: Object.fromEntries(socialKeys.map((key) => [key, site.socials[key] ?? ""])) as Record<SocialKey, string>,
  license: site.licenseNumber ?? "",
});

/** The agency's phones, emails, address, hours and social links, as the header, footer, contact page and chat buttons show them. */
export function ContactForm({ labels, initial }: { labels: WebsiteLabels; initial: SiteDetails }) {
  const k = labels.website.contact;
  const c = labels.website.common;
  const [values, setValues] = useState<Values>(fromSite(initial));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [saved, setSaved] = useState(false);
  const router = useRouter();
  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setSaved(false);
    setValues((current) => ({ ...current, [key]: value }));
  };

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(undefined);
    const result = await requestJson<SiteDetails>("PUT", "/api/staff/admin/website/site", {
      phones: values.phones.filter((phone) => phone.display.trim() || phone.tel.trim()).map((phone) => ({ display: phone.display.trim(), tel: phone.tel.replace(/[\s()-]/g, ""), whatsapp: phone.whatsapp, telegram: phone.telegram })),
      emails: values.emails.filter((email) => email.address.trim()).map((email) => ({ label: email.label.trim() || "General", address: email.address.trim() })),
      address: toLines(values.address).length > 0 ? { lines: toLines(values.address), ...values.place } : null,
      mapUrl: values.mapUrl.trim() || null,
      hours: values.hours.en.trim() ? cleanTexts(values.hours) : null,
      socials: Object.fromEntries(socialKeys.filter((key) => values.socials[key].trim()).map((key) => [key, values.socials[key].trim()])),
      licenseNumber: values.license.trim() || null,
    });
    setBusy(false);
    if (result.kind !== "ok") return setError(websiteErrorMessage(result, labels));
    setValues(fromSite(result.data));
    setSaved(true);
    router.refresh();
  }

  const listField = <T,>(items: T[], change: (next: T[]) => void, blank: T, render: (item: T, update: (item: T) => void, index: number) => React.ReactNode, add: string) => (
    <div className="grid grid-cols-1 gap-3">
      {items.map((item, index) => (
        <div key={index} className="flex items-start gap-2">
          <div className="grid flex-1 gap-2 sm:grid-cols-2">{render(item, (next) => change(items.map((entry, i) => (i === index ? next : entry))), index)}</div>
          <button type="button" onClick={() => change(items.filter((_, i) => i !== index))} aria-label={k.remove} title={k.remove} className={`${buttonQuiet} mt-1`}>
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      ))}
      <div>
        <button type="button" onClick={() => change([...items, blank])} className={buttonOutline}>
          <Plus className="size-4" aria-hidden="true" />
          {add}
        </button>
      </div>
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-5">
      <p className="rounded-xl bg-sky-50 px-4 py-3 text-sm text-sky-700">{k.builtIn}</p>
      <Card className="grid grid-cols-1 gap-4 p-4 sm:p-6">
        <h2 className="text-lg font-bold text-navy">{k.phones}</h2>
        <p className="-mt-2 text-sm text-ink-muted">{k.mainPhone}</p>
        {listField(
          values.phones,
          (phones) => set("phones", phones),
          { display: "", tel: "", whatsapp: false, telegram: false },
          (phone, update, index) => (
            <>
              <Field id={`phone-display-${index}`} label={k.phoneDisplay}>
                <input id={`phone-display-${index}`} dir="ltr" placeholder="+251 91 228 9996" value={phone.display} onChange={(event) => update({ ...phone, display: event.target.value })} className={`${fieldClass} h-12 text-start`} />
              </Field>
              <Field id={`phone-tel-${index}`} label={k.phoneTel}>
                <input id={`phone-tel-${index}`} dir="ltr" inputMode="tel" placeholder="+251912289996" value={phone.tel} onChange={(event) => update({ ...phone, tel: event.target.value })} className={`${fieldClass} h-12 text-start`} />
              </Field>
              <div className="flex flex-wrap gap-x-5 sm:col-span-2">
                {(["whatsapp", "telegram"] as const).map((app) => (
                  <label key={app} className="flex min-h-11 items-center gap-2">
                    <input type="checkbox" checked={phone[app]} onChange={(event) => update({ ...phone, [app]: event.target.checked })} className="size-4 accent-navy" />
                    <span className="text-sm font-semibold text-navy">{k[app]}</span>
                  </label>
                ))}
              </div>
            </>
          ),
          k.addPhone,
        )}
      </Card>
      <Card className="grid grid-cols-1 gap-4 p-4 sm:p-6">
        <h2 className="text-lg font-bold text-navy">{k.emails}</h2>
        {listField(
          values.emails,
          (emails) => set("emails", emails),
          { label: "", address: "" },
          (email, update, index) => (
            <>
              <input aria-label={k.emailLabel} id={`email-label-${index}`} placeholder={k.emailLabel} value={email.label} onChange={(event) => update({ ...email, label: event.target.value })} className={`${fieldClass} h-12`} />
              <input aria-label={k.emailAddress} id={`email-address-${index}`} type="email" dir="ltr" inputMode="email" autoCapitalize="none" spellCheck={false} placeholder="name@example.com" value={email.address} onChange={(event) => update({ ...email, address: event.target.value })} className={`${fieldClass} h-12 text-start`} />
            </>
          ),
          k.addEmail,
        )}
      </Card>
      <Card className="grid grid-cols-1 gap-5 p-4 sm:p-6">
        <Field id="address" label={k.address} help={k.addressHelp}>
          <textarea id="address" rows={3} value={values.address} onChange={(event) => set("address", event.target.value)} className={`${fieldClass} py-2.5 text-start`} />
        </Field>
        <Field id="mapUrl" label={k.mapUrl}>
          <input id="mapUrl" dir="ltr" inputMode="url" autoCapitalize="none" spellCheck={false} placeholder="https://www.google.com/maps/..." value={values.mapUrl} onChange={(event) => set("mapUrl", event.target.value)} className={`${fieldClass} h-12 text-start`} />
        </Field>
        <TextFields id="hours" label={k.hours} value={values.hours} onChange={(hours) => set("hours", hours)} labels={labels} />
      </Card>
      <Card className="grid grid-cols-1 gap-4 p-4 sm:p-6">
        <h2 className="text-lg font-bold text-navy">{k.socials}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {socialKeys.map((key) => (
            <Field key={key} id={`social-${key}`} label={socialNames[key]}>
              <input id={`social-${key}`} dir="ltr" inputMode="url" autoCapitalize="none" spellCheck={false} placeholder="https://..." value={values.socials[key]} onChange={(event) => set("socials", { ...values.socials, [key]: event.target.value })} className={`${fieldClass} h-12 text-start`} />
            </Field>
          ))}
        </div>
        <Field id="license" label={k.license}>
          <input id="license" dir="ltr" value={values.license} maxLength={60} onChange={(event) => set("license", event.target.value)} className={`${fieldClass} h-12 text-start sm:max-w-xs`} />
        </Field>
      </Card>
      <FormFooter busy={busy} error={error} onCancel={() => { setValues(fromSite(initial)); setError(undefined); setSaved(false); }} labels={labels} />
      {saved && (
        <p role="status" className="text-sm font-semibold text-success">
          {c.saved}
        </p>
      )}
    </form>
  );
}
