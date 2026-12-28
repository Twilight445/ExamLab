import Link from "next/link";
import { requireUser } from "@/features/account/access";
import { language, meta } from "@/config/locale";
import { serverClient } from "@/lib/supabase/server";
import {
  PageContainer,
  PageHeader,
  SectionHeader,
} from "@/components/layout/page";
import { EmptyState } from "@/components/shared/states";
import { studentExams } from "@/features/exams/repository";
import { LoadIssue, StudentCards } from "@/features/exams/student-cards";

export async function generateMetadata() {
  const { t } = await language();
  return meta(t.mine, t.overview, true);
}
export default async function MyExams() {
  const path = "/dashboard/exams";
  await requireUser(path);
  const { locale, t } = await language();
  const exams = await studentExams(await serverClient());
  return (
    <PageContainer>
      <PageHeader title={t.mine} description={t.overview} />
      {!exams ? (
        <LoadIssue path={path} locale={locale} />
      ) : !exams.length ? (
        <EmptyState message={t.noTargets} />
      ) : (
        <section>
          <SectionHeader>{t.availableExams}</SectionHeader>
          {!exams.some((exam) => exam.selected) && (
            <p className="secondary mb-4">{t.noSelection}</p>
          )}
          <StudentCards items={exams} locale={locale} editable />
        </section>
      )}
      <Link className="btn outline" href="/dashboard/discover">
        {t.explore}
      </Link>
    </PageContainer>
  );
}
