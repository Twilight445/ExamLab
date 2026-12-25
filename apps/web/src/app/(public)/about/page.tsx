import { Info, infoMeta } from "@/components/layout/info";
export const generateMetadata = () => infoMeta("about", "intro");
export default function Page() {
  return <Info title="about" description="intro" />;
}
