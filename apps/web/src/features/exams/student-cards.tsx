import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { dictionary, type Locale } from "@/config/copy";
import { Badge, Alert } from "@/components/ui/base";
import type { StudentExam } from "./repository";
import { TargetButton } from "./target-button";

export function LoadIssue({ locale, path }: { locale: Locale; path: string }) {
  const t = dictionary(locale);
  return (
    <Alert>
      {t.loadIssue}{" "}
      <a className="underline" href={path}>
        {t.retry}
      </a>
    </Alert>
  );
}

export function examPath(exam: StudentExam) {
  return "/dashboard/exams/" + exam.familySlug + "/" + exam.slug;
}

export function StudentCards({
  items,
  locale,
  editable = false,
}: {
  items: StudentExam[];
  locale: Locale;
  editable?: boolean;
}) {
  const t = dictionary(locale);
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {items.map((exam) => (
        <li className="card flex flex-col items-start gap-3" key={exam.id}>
          <div className="row">
            <span className="caption">{exam.authority}</span>
            {exam.selected && <Badge tone="success">{t.selectedExam}</Badge>}
          </div>
          <p className="secondary text-sm">
            {locale === "or-IN" ? exam.family_or : exam.family_en}
          </p>
          <Link
            href={examPath(exam)}
            className="action max-w-full mb-auto inline-flex min-h-11 items-center gap-2 font-semibold"
          >
            {exam.title}
            <ArrowRight className="shrink-0" size={18} />
          </Link>
          {editable && (
            <TargetButton
              id={exam.id}
              title={exam.title}
              selected={exam.selected}
              locale={locale}
            />
          )}
        </li>
      ))}
    </ul>
  );
}
