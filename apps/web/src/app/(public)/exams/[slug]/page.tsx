import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { language, meta } from "@/config/locale";
import {
  PageContainer,
  PageHeader,
  SectionHeader,
} from "@/components/layout/page";
import { Card } from "@/components/ui/base";
import { getExamBySlug, authorities } from "@/features/exams/catalog";
import { ExamAvailabilityBadge } from "@/features/exams/grid";
type Props = { params: Promise<{ slug: string }> };
async function data({ params }: Props) {
  const exam = getExamBySlug((await params).slug);
  if (!exam) notFound();
  return { ...(await language()), exam };
}
export async function generateMetadata(props: Props) {
  const { exam, locale } = await data(props);
  return meta(exam.name[locale], exam.summary[locale]);
}
export default async function ExamDetail(props: Props) {
  const { t, exam, locale } = await data(props);
  return (
    <PageContainer>
      <Link className="action" href="/exams">
        <ArrowLeft size={18} />
        {t.allExams}
      </Link>
      <PageHeader
        title={exam.name[locale]}
        description={exam.summary[locale]}
      />
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <SectionHeader>{t.authority}</SectionHeader>
          <p lang="en-IN">
            {authorities[exam.authority]} ({exam.authority})
          </p>
          <p className="secondary mt-6">{t.pending}</p>
        </Card>
        <Card>
          <SectionHeader>{t.resources}</SectionHeader>
          <ExamAvailabilityBadge locale={locale} exam={exam} />
          <ul className="mt-4 list-inside list-disc">
            {exam.resources.map((key) => (
              <li key={key}>{t[key]}</li>
            ))}
          </ul>
        </Card>
      </div>
    </PageContainer>
  );
}
