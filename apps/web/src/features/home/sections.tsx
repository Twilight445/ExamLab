import Link from "next/link";
import {
  ArrowRight,
  ArrowDown,
  ClipboardList,
  ChartColumn,
  Languages,
  Layers,
  Lightbulb,
} from "lucide-react";
import { resources, type Copy } from "@/config/copy";
import { StudyLandscape } from "./illustration";
export function Hero({ t }: { t: Copy }) {
  return (
    <section className="hero">
      <div className="wrap">
        <div>
          <h1>
            {t.hero} <span>{t.focus}</span> {t.end}
          </h1>
          <p className="secondary my-6 max-w-lg text-lg">{t.intro}</p>
          <div className="row">
            <Link href="/exams" className="btn primary lg">
              {t.explore}
              <ArrowRight size={19} />
            </Link>
            <a href="#workflow" className="btn ghost">
              {t.how}
              <ArrowDown size={17} />
            </a>
          </div>
        </div>
        <StudyLandscape />
      </div>
    </section>
  );
}
const icons = [ClipboardList, Layers, Lightbulb, ChartColumn, Languages];
export function Preparation({ t }: { t: Copy }) {
  return (
    <>
      <section className="surface border-y py-14">
        <div className="wrap">
          <h2>{t.resources}</h2>
          <p className="secondary mt-2">{t.future}</p>
          <ul className="mt-8 grid gap-6 sm:grid-cols-3 lg:grid-cols-5">
            {resources.map((key, i) => {
              const Icon = icons[i];
              return (
                <li key={key} className="flex items-center gap-3 font-semibold">
                  <Icon className="shrink-0 text-[var(--primary)]" />
                  {t[key]}
                </li>
              );
            })}
          </ul>
        </div>
      </section>
      <section className="wrap py-14" id="workflow">
        <h2>{t.how}</h2>
        <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[t.choose, t.practice, t.review, t.improve].map((step, i) => (
            <li key={step} className="row font-semibold">
              <span className="symbol">{i + 1}</span>
              {step}
            </li>
          ))}
        </ol>
      </section>
      <section className="wrap hero mb-14 flex flex-wrap items-center justify-between gap-5 rounded-2xl p-8">
        <h2>{t.cta}</h2>
        <Link className="btn primary" href="/exams">
          {t.explore}
          <ArrowRight size={18} />
        </Link>
      </section>
    </>
  );
}
