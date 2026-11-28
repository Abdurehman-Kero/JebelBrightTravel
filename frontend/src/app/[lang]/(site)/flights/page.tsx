import { ServicePage, serviceMetadata } from "@/components/service/ServicePage";

export const generateMetadata = () => serviceMetadata("flights");

// Service page (milestone M1 preview), built from the shared service template.
export default function Page() {
  return <ServicePage id="flights" />;
}
