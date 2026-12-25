import { currentUser } from "@/features/account/access";
import { SessionSync } from "@/features/account/session";
import Link from "next/link";
import { language } from "@/config/locale";
import { listExams } from "@/features/exams/catalog";
import { PublicHeader, BrandMark } from "./navigation";
export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { t, locale } = await language();
  const signedIn = Boolean(await currentUser());
  return (
    <>
      <SessionSync signedIn={signedIn} />
      <PublicHeader locale={locale} signedIn={signedIn} />
      {children}
      <footer className="surface border-t py-10 text-sm">
        <div className="wrap grid gap-8 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
          <div>
            <BrandMark />
            <p className="mt-5 max-w-sm secondary">{t.disclaimer}</p>
          </div>
          <nav aria-label={t.exams}>
            {listExams().map((e) => (
              <Link key={e.slug} href={"/exams/" + e.slug}>
                {e.name[locale]}
              </Link>
            ))}
          </nav>
          <nav aria-label={t.about}>
            <Link href="/about">{t.about}</Link>
            <Link href="/contact">{t.contact}</Link>
            <Link href="/about#integrity">{t.integrity}</Link>
          </nav>
          <div className="secondary space-y-3">
            <p>
              {t.privacy} · {t.unavailable}
            </p>
            <p>
              {t.terms} · {t.unavailable}
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
