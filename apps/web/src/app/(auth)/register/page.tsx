import { Info, infoMeta } from "@/components/layout/info";
export const generateMetadata = () => infoMeta("register", "authText");
export default function Page() {
  return <Info title="register" description="authText" />;
}
