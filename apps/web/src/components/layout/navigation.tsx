"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BookOpenCheck, Menu, Languages } from "lucide-react";
import { dictionary, type Locale } from "@/config/copy";
import { site } from "@/config/site";
import { ThemeToggle } from "../shared/theme-toggle";
import { Sheet } from "../ui/interactive";

export const links = {
  home: "/",
  exams: "/exams",
  about: "/about",
  contact: "/contact",
  login: "/login",
  register: "/register",
};
export function BrandMark() {
  return (
    <Link href="/" className="brand">
      <span className="primary rounded-xl p-2">
        <BookOpenCheck size={22} />
      </span>
      {site.name}
    </Link>
  );
}
export function Preferences({ locale }: { locale: Locale }) {
  const t = dictionary(locale);
  return (
    <>
      <label className="language">
        <Languages size={18} />
        <select
          aria-label={t.language}
          value={locale}
          onChange={(e) => {
            document.cookie =
              "locale=" +
              e.target.value +
              "; Path=/; Max-Age=31536000; SameSite=Lax";
            location.reload();
          }}
        >
          <option value="en-IN">English</option>
          <option lang="or-IN" value="or-IN">
            ଓଡ଼ିଆ
          </option>
        </select>
      </label>
      <ThemeToggle labels={t} />
    </>
  );
}
export function MobileNavigation({
  locale,
  children,
}: {
  locale: Locale;
  children: (close: () => void) => React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const t = dictionary(locale);
  return (
    <Sheet
      open={open}
      onOpenChange={setOpen}
      closeLabel={t.close}
      title={t.menu}
      trigger={
        <button className="icon-btn" aria-label={t.menu}>
          <Menu />
        </button>
      }
    >
      <div className="space-y-6 pt-4">
        {children(() => setOpen(false))}
        <div className="row">
          <Preferences locale={locale} />
        </div>
      </div>
    </Sheet>
  );
}
export function PublicHeader({
  locale,
  signedIn,
}: {
  locale: Locale;
  signedIn: boolean;
}) {
  const path = usePathname(),
    t = dictionary(locale);
  function nav(account: boolean, close?: () => void) {
    if (account && signedIn)
      return (
        <Link href="/dashboard" onClick={close} className="btn primary">
          {t.dashboard}
        </Link>
      );
    return (
      <nav aria-label={account ? t.login : t.menu} className="nav-links">
        {(Object.keys(links) as (keyof typeof links)[])
          .filter((k) => account === (k === "login" || k === "register"))
          .map((k) => (
            <Link
              key={k}
              onClick={close}
              href={links[k]}
              aria-current={
                path === links[k]
                  ? "page"
                  : k === "exams" && path.startsWith("/exams/")
                    ? "location"
                    : undefined
              }
              className={k === "register" ? "btn primary" : ""}
            >
              {t[k]}
            </Link>
          ))}
      </nav>
    );
  }
  return (
    <header className="surface border-b">
      <div className="wrap flex min-h-18 items-center justify-between gap-3">
        <BrandMark />
        <div className="hidden lg:contents">
          {nav(false)}
          <div className="flex items-center gap-3">
            <Preferences locale={locale} />
            {nav(true)}
          </div>
        </div>
        <div className="lg:hidden">
          <MobileNavigation locale={locale}>
            {(close) => (
              <>
                {nav(false, close)}
                {nav(true, close)}
              </>
            )}
          </MobileNavigation>
        </div>
      </div>
    </header>
  );
}
