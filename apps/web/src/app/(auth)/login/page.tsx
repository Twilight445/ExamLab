import { Info, infoMeta } from "@/components/layout/info";
export const generateMetadata = () => infoMeta("login", "authText");
export default function Page() {
  return <Info title="login" description="authText" />;
}
