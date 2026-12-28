import Link from "next/link";
import {
  ArrowRight,
  Landmark,
  Building2,
  GraduationCap,
  School,
} from "lucide-react";
import { Badge } from "@/components/ui/base";
import { dictionary, type Locale } from "@/config/copy";
import { authorities, type ExamCatalogEntry } from "./catalog";
const symbols = {
  OPSC: Landmark,
  OSSC: Building2,
  OSSSC: School,
  OAVS: GraduationCap,
};
type Props = { locale: Locale; exam: ExamCatalogEntry };
export function ExamAvailabilityBadge({ locale, exam }: Props) {
  return <Badge tone="warning">{dictionary(locale)[exam.status]}</Badge>;
}
function ExamCard({ exam, locale, basePath }: Props & { basePath: string }) {
  const Icon = symbols[exam.authority];
  return (
    <article className="card exam">
      <div className="flex items-center justify-between gap-1">
        <span className={"symbol " + exam.authority}>
          <Icon size={25} />
        </span>
        <ExamAvailabilityBadge locale={locale} exam={exam} />
      </div>
      <h3 className="mt-5 text-lg font-bold">{exam.name[locale]}</h3>
      <p className="caption mt-1" lang="en-IN">
        {authorities[exam.authority]}
      </p>
      <p className="secondary my-4 text-sm">{exam.summary[locale]}</p>
      <Link className="action mt-auto" href={basePath + "/" + exam.slug}>
        {dictionary(locale).details}
        <span className="sr-only">{exam.name[locale]}</span>
        <ArrowRight size={16} />
      </Link>
    </article>
  );
}
export function ExamGrid({
  items,
  locale,
  basePath = "/exams",
}: {
  items: ExamCatalogEntry[];
  basePath?: string;
  locale: Locale;
}) {
  return (
    <div
      className={
        basePath === "/exams"
          ? "grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
          : "grid gap-5 sm:grid-cols-2"
      }
    >
      {items.map((exam) => (
        <ExamCard
          basePath={basePath}
          key={exam.slug}
          exam={exam}
          locale={locale}
        />
      ))}
    </div>
  );
}
