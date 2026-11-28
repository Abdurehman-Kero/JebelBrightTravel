import { ServicePage, serviceMetadata } from "@/components/service/ServicePage";

export const generateMetadata = () => serviceMetadata("hotels");

// Hotels and transport (milestone M1 preview), built from the shared service template.
export default function Page() {
  return <ServicePage id="hotels" />;
}
