import { Info, infoMeta } from "@/components/layout/info";
export const generateMetadata = () => infoMeta("contact", "contactText");
export default function Page() {
  return <Info title="contact" description="contactText" />;
}
