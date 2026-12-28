import { requireUser } from "@/features/account/access";
import { language, meta } from "@/config/locale";
import {
  PageContainer,
  PageHeader,
  SectionHeader,
} from "@/components/layout/page";
import { listExams } from "@/features/exams/catalog";
import { ExamGrid } from "@/features/exams/grid";
export async function generateMetadata() {
  const { t } = await language();
  return meta(t.explore, t.provisional, true);
}
export default async function Discover() {
  await requireUser("/dashboard/discover");
  const { locale, t } = await language();
  return (
    <PageContainer>
      <PageHeader title={t.explore} description={t.provisional} />
      <section>
        <SectionHeader>{t.categories}</SectionHeader>
        <ExamGrid
          items={listExams()}
          locale={locale}
          basePath="/dashboard/exams"
        />
      </section>
    </PageContainer>
  );
}
