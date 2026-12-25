import Link from "next/link";
import { language, meta } from "@/config/locale";
import type { Copy } from "@/config/copy";
import { PageContainer, PageHeader, SectionHeader } from "./page";
type Key = keyof Copy;
export async function infoMeta(title: Key, description: Key) {
  const { t } = await language();
  return meta(t[title], t[title] + " · " + t[description], title !== "about");
}
export async function Info({
  title,
  description,
}: {
  title: Key;
  description: Key;
}) {
  const { t } = await language();
  return (
    <PageContainer>
      <PageHeader title={t[title]} description={t[description]} />
      {title === "about" && (
        <section className="max-w-2xl" id="integrity">
          <SectionHeader>{t.integrity}</SectionHeader>
          <p>{t.policy}</p>
        </section>
      )}
      <p className="secondary">{t.disclaimer}</p>
      <Link className="btn primary" href="/exams">
        {t.explore}
      </Link>
    </PageContainer>
  );
}
