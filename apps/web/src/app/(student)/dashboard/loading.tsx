import { language } from "@/config/locale";
import { PageContainer } from "@/components/layout/page";
import { Skeleton } from "@/components/ui/base";
export default async function Loading() {
  const { t } = await language();
  return (
    <PageContainer>
      <div role="status" className="space-y-4">
        {t.loadingStudent}
        <Skeleton />
        <Skeleton />
      </div>
    </PageContainer>
  );
}
