import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { language, meta } from "@/config/locale";
import { requireUser } from "@/features/account/access";
import { destination } from "@/features/account/rules";
import { serverClient } from "@/lib/supabase/server";
import {
  PageContainer,
  PageHeader,
  SectionHeader,
} from "@/components/layout/page";
import { Badge, Card } from "@/components/ui/base";
import { EmptyState } from "@/components/shared/states";
import { authorities, getExamBySlug } from "./catalog";
import { studentExams } from "./repository";
import { StudentCards, LoadIssue } from "./student-cards";
import { TargetButton } from "./target-button";

export async function hubMetadata() {
  const { t } = await language();
  return meta(t.exams, t.provisional, true);
}
export async function ExamHub({
  slug,
  examSlug,
}: {
  slug: string;
  examSlug?: string;
}) {
  const familyPath = "/dashboard/exams/" + slug;
  const path = familyPath + (examSlug ? "/" + examSlug : "");
  await requireUser(path);
  if (destination(path) !== path) notFound();
  const { locale, t } = await language();
  const family = getExamBySlug(slug);
  const exams = await studentExams(await serverClient());
  if (!exams)
    return (
      <PageContainer>
        <h1>{t.exams}</h1>
        <LoadIssue locale={locale} path={path} />
      </PageContainer>
    );
  const members = exams.filter((exam) => exam.familySlug === slug);
  const individual = members.find((exam) => exam.slug === examSlug);
  const first = members[0];
  if ((examSlug && !individual) || (!family && !first)) notFound();
  const name =
    family?.name[locale] ??
    (locale === "or-IN" ? first.family_or : first.family_en);
  const organization =
    individual?.organization ??
    first?.organization ??
    (family && authorities[family.authority]);
  return (
    <PageContainer>
      <Link
        className="action inline-flex min-h-11 items-center gap-2"
        href={individual ? familyPath : "/dashboard/discover"}
      >
        <ArrowLeft size={18} />
        {individual ? name : t.explore}
      </Link>
      <PageHeader
        title={individual?.title ?? name}
        description={
          individual ? name : (family?.summary[locale] ?? t.provisional)
        }
      />
      <div className="grid gap-5 md:grid-cols-2">
        <Card>
          <SectionHeader>{t.authority}</SectionHeader>
          <p lang="en-IN">{organization}</p>
          <p className="secondary mt-4 text-sm">
            {individual ? t.noRules : t.pending}
          </p>
        </Card>
        <Card>
          <SectionHeader>{t.resources}</SectionHeader>
          <p className="secondary">{t.future}</p>
          {family && (
            <ul className="mt-3 list-inside list-disc text-sm">
              {family.resources.map((key) => (
                <li key={key}>{t[key]}</li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      {individual ? (
        <Card>
          <div className="row justify-between">
            <div className="row">
              <Badge tone="success">{t.verifiedPattern}</Badge>
              {individual.selected && <span>{t.selectedExam}</span>}
            </div>
            <TargetButton
              id={individual.id}
              title={individual.title}
              locale={locale}
              selected={individual.selected}
            />
          </div>
        </Card>
      ) : (
        <section>
          <SectionHeader>{t.availableExams}</SectionHeader>
          {members.length ? (
            <StudentCards items={members} locale={locale} editable />
          ) : (
            <Card>
              <EmptyState message={t.noTargets} />
            </Card>
          )}
        </section>
      )}
    </PageContainer>
  );
}
