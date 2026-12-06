import type { ReactNode } from "react";
import { RecordWindow } from "@/components/ui/RecordWindow";
import { isWebsiteSection } from "@/components/website/sections";
import { getDictionary } from "@/i18n/get";

// The window itself, so that it opens at once and the content appears inside it when it has been read.
export default async function WebsiteWindowLayout({ children, params }: { children: ReactNode; params: Promise<{ section: string }> }) {
  const [{ section }, { t }] = await Promise.all([params, getDictionary()]);
  const heading = isWebsiteSection(section) ? t.website.sections[section].title : t.website.title;
  return (
    <RecordWindow key={section} size="medium" heading={heading} closeLabel={t.website.common.back}>
      {children}
    </RecordWindow>
  );
}
