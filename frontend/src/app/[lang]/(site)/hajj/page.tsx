import { ServicePage, serviceMetadata } from "@/components/service/ServicePage";

export const generateMetadata = () => serviceMetadata("hajj");

// Service page (milestone M1 preview), built from the shared service template.
export default function Page() {
  return <ServicePage id="hajj" />;
}
