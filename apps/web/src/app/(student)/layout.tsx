import { language } from "@/config/locale";
import { StudentShell } from "@/components/layout/student";
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { locale } = await language();
  return <StudentShell locale={locale}>{children}</StudentShell>;
}
