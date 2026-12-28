"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  PanelLeft,
  LayoutDashboard,
  BookOpen,
  Compass,
  ClipboardList,
  PenLine,
  ChartColumn,
  Bookmark,
  Settings,
  UserRound,
} from "lucide-react";
import { type Locale, dictionary, type Copy } from "@/config/copy";
import { BrandMark, MobileNavigation, Preferences, links } from "./navigation";
import { DropdownMenu } from "../ui/interactive";
const studentItems = {
  dashboard: LayoutDashboard,
  mine: BookOpen,
  explore: Compass,
  series: ClipboardList,
  practice: PenLine,
  analytics: ChartColumn,
  saved: Bookmark,
  settings: Settings,
};
type Item = keyof typeof studentItems;
const paths: Partial<Record<Item, string>> = {
  dashboard: "/dashboard",
  mine: "/dashboard/exams",
  series: "/mock",
  explore: "/dashboard/discover",
  settings: "/settings",
};
const compact = {
  dashboard: "home",
  mine: "mine",
  explore: "exams",
  settings: "settings",
} as const;
function NavigationItems({
  t,
  mobile = false,
  close,
}: {
  t: Copy;
  mobile?: boolean;
  close?: () => void;
}) {
  const path = usePathname();
  return (
    (mobile ? Object.keys(compact) : Object.keys(studentItems)) as Item[]
  ).map((key) => {
    const Icon = studentItems[key];
    const label = t[mobile ? compact[key as keyof typeof compact] : key];
    const content = (
      <>
        <Icon size={20} />
        <span>{label}</span>
      </>
    );
    const href = paths[key];
    return href ? (
      <Link
        key={key}
        href={href}
        onClick={close}
        aria-current={
          path === href
            ? "page"
            : key === "mine" && path.startsWith(href + "/")
              ? "location"
              : undefined
        }
        title={label}
      >
        {content}
      </Link>
    ) : (
      <span key={key} aria-disabled="true" title={label + " · " + t.planned}>
        {content}
        <small>{t.planned}</small>
      </span>
    );
  });
}
function Profile({ t, compact = false }: { t: Copy; compact?: boolean }) {
  const router = useRouter();
  return (
    <DropdownMenu
      trigger={
        <button aria-label={t.profile} className="icon-btn">
          <UserRound size={21} />
          {compact && t.profile}
        </button>
      }
      items={[
        { label: t.home, onSelect: () => router.push(links.home) },
        { label: t.profile, onSelect: () => router.push("/profile") },
        { label: t.settings, onSelect: () => router.push("/settings") },
      ]}
    />
  );
}
export function StudentShell({
  children,
  locale,
}: {
  children: React.ReactNode;
  locale: Locale;
}) {
  const [collapsed, setCollapsed] = useState(false),
    t = dictionary(locale);
  return (
    <div className="flex min-h-dvh">
      <aside
        className={
          "surface hidden border-r lg:block " + (collapsed ? "narrow" : "w-72")
        }
      >
        <div className="flex h-20 items-center justify-between px-4">
          {!collapsed && <BrandMark />}
          <button
            aria-expanded={!collapsed}
            aria-label={t.sidebar}
            className="icon-btn"
            onClick={() => setCollapsed(!collapsed)}
          >
            <PanelLeft />
          </button>
        </div>
        <nav className="side">
          <NavigationItems t={t} />
        </nav>
      </aside>
      <div className="min-w-0 flex-1 pb-28 lg:pb-0">
        <header className="surface flex h-18 items-center justify-between border-b px-3 lg:justify-end lg:gap-4 lg:px-8">
          <div className="lg:hidden">
            <MobileNavigation locale={locale}>
              {(close) => (
                <nav className="side">
                  <NavigationItems t={t} close={close} />
                </nav>
              )}
            </MobileNavigation>
          </div>
          <div className="lg:hidden">
            <BrandMark />
          </div>
          <div className="hidden lg:contents">
            <Preferences locale={locale} />
          </div>
          <Profile t={t} />
        </header>
        {children}
        <nav className="bottom-nav surface fixed inset-x-0 bottom-0 grid grid-cols-5 border-t lg:hidden">
          <NavigationItems t={t} mobile />
          <Profile compact t={t} />
        </nav>
      </div>
    </div>
  );
}
