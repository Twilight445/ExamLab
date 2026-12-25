import { language, meta } from "@/config/locale";
import { PageContainer, PageHeader } from "@/components/layout/page";
import { listExams } from "@/features/exams/catalog";
import { ExamSearch } from "@/features/exams/search";
export async function generateMetadata() {
  const { t } = await language();
  return meta(t.explore, t.choose + ". " + t.future);
}
export default async function Exams() {
  const { t, locale } = await language();
  return (
    <PageContainer>
      <PageHeader title={t.explore} description={t.future} />
      <ExamSearch items={listExams()} locale={locale} />
    </PageContainer>
  );
}
