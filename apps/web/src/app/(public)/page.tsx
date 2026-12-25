import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { language, meta } from "@/config/locale";
import { Hero, Preparation } from "@/features/home/sections";
import { listExams } from "@/features/exams/catalog";
import { ExamGrid } from "@/features/exams/grid";
export async function generateMetadata() {
  const { t } = await language();
  return meta(t.hero + " " + t.focus + " " + t.end, t.intro);
}
export default async function Home() {
  const { t, locale } = await language();
  return (
    <main id="main" className="landing">
      <Hero t={t} />
      <section className="wrap py-12">
        <div className="row mb-6 justify-between">
          <h2>{t.choose}</h2>
          <Link className="action" href="/exams">
            {t.allExams}
            <ArrowRight size={17} />
          </Link>
        </div>
        <ExamGrid locale={locale} items={listExams()} />
      </section>
      <Preparation t={t} />
    </main>
  );
}
