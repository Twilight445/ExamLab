import { requireUser } from "@/features/account/access";
import { language, meta } from "@/config/locale";
import { PageContainer, PageHeader } from "@/components/layout/page";
export async function generateMetadata() {
  const { t } = await language();
  return meta(t.dashboard, t.preview, true);
}
export default async function Dashboard() {
  await requireUser("/dashboard");
  const { t } = await language();
  return (
    <PageContainer>
      <PageHeader title={t.dashboard} description={t.preview} />
    </PageContainer>
  );
}
