import { grade, prompts } from "@/features/mock/paper";
import Link from "next/link";
import { Compass, ArrowRight } from "lucide-react";
import { account } from "@/features/account/access";
import { language, meta } from "@/config/locale";
import { PageContainer, PageHeader } from "@/components/layout/page";
import { Card } from "@/components/ui/base";
import { EmptyState } from "@/components/shared/states";
import { studentExams } from "@/features/exams/repository";
import {
  StudentCards,
  LoadIssue,
  examPath,
} from "@/features/exams/student-cards";

export async function generateMetadata() {
  const { t } = await language();
  return meta(t.dashboard, t.overview, true);
}
export default async function Dashboard() {
  const { locale, t } = await language();
  const { db, profile } = await account("/dashboard");
  const [exams, history] = await Promise.all([
    studentExams(db),
    db.rpc("practice_history"),
  ]);
  const dates = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  });
  const selected = exams?.filter((exam) => exam.selected);
  const name = profile?.display_name;
  const single = selected?.length === 1 ? selected[0] : undefined;
  return (
    <PageContainer>
      <PageHeader
        title={name ? t.welcomeStudent + ", " + name : t.welcomeStudent}
        description={t.overview}
      />
      {(!profile || !exams) && <LoadIssue locale={locale} path="/dashboard" />}
      <Link href="/mock" className="btn primary">
        {t.series} · 20 MCQs <ArrowRight size={18} />
      </Link>
      <section aria-labelledby="recent" className="space-y-3">
        <h2 id="recent">{t.recentMocks}</h2>
        {history.error ? (
          <p role="status">{t.historyError}</p>
        ) : history.data.length === 0 ? (
          <p>{t.historyEmpty}</p>
        ) : (
          <Card>
            <ol className="divide-y">
              {history.data.map(({ finished_at, answers }) => {
                const { score } = grade(
                  answers as Record<number, number | null>,
                );
                return (
                  <li
                    key={finished_at}
                    className="flex flex-wrap items-center justify-between gap-2 py-3"
                  >
                    <time dateTime={finished_at}>
                      {dates.format(new Date(finished_at))} IST
                    </time>
                    <strong className="tabular-nums">
                      {score}/{prompts.length}
                    </strong>
                  </li>
                );
              })}
            </ol>
          </Card>
        )}
      </section>
      <section className="space-y-4">
        <div className="row justify-between">
          <h2>{t.mine}</h2>
          <Link
            href="/dashboard/exams"
            className="action inline-flex min-h-11 items-center gap-2"
          >
            {t.manage}
            <ArrowRight size={17} />
          </Link>
        </div>
        {selected &&
          (selected.length ? (
            <StudentCards items={selected} locale={locale} />
          ) : (
            <Card>
              <EmptyState
                message={exams?.length ? t.noSelection : t.noTargets}
              />
            </Card>
          ))}
      </section>
      <Card>
        <section className="flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <span className="primary rounded-xl p-3">
              <Compass />
            </span>
            <div>
              <h2>{t.keepGoing}</h2>
              <p className="secondary mt-1 text-sm">
                {single?.title ?? t.provisional}
              </p>
            </div>
          </div>
          <Link
            className="btn primary"
            href={single ? examPath(single) : "/dashboard/discover"}
          >
            {single ? t.details : t.explore}
            <ArrowRight size={18} />
          </Link>
        </section>
      </Card>
    </PageContainer>
  );
}
