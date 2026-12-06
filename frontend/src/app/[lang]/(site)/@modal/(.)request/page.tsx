import { getDictionary } from "@/i18n/dictionaries";
import { getContact } from "@/lib/contact";
import { Accent } from "@/components/ui/Accent";
import { requestOptions } from "@/components/request/request-data";
import { RequestDialog } from "@/components/request/RequestDialog";
import { RequestFromAddress } from "@/components/request/RequestFromAddress";

// Clicking a "Book" or "Request" link anywhere opens the request form here, over the page you are on (Next intercepts the
// link to /request). A direct visit or a reload of /request shows the full page instead (../../request/page.tsx).
export default async function RequestPopup() {
  const { locale, t } = await getDictionary();
  const { mainPhone } = await getContact();
  return (
    <RequestDialog title={<Accent text={t.request.title} className="text-sky" />} subtitle={t.request.subtitle} closeLabel={t.common.close}>
      <RequestFromAddress {...requestOptions(t, locale)} contact={{ tel: mainPhone.tel }} popup={{ closeLabel: t.common.close }} />
    </RequestDialog>
  );
}
