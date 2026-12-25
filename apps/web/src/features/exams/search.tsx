"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Input, Button } from "@/components/ui/base";
import { EmptyState } from "@/components/shared/states";
import { dictionary, type Locale } from "@/config/copy";
import { authorities, type ExamCatalogEntry } from "./catalog";
import { ExamGrid } from "./grid";
const normalize = (s: string) =>
  s
    .normalize()
    .toLowerCase()
    .replace(/[\s\u200c\u200d]+/g, "");
export function ExamSearch({
  items,
  locale,
}: {
  items: ExamCatalogEntry[];
  locale: Locale;
}) {
  const params = useSearchParams(),
    t = dictionary(locale);
  const [q, setQuery] = useState(params.get("q") || ""),
    group = params.get("authority") || "";
  const selected = Object.hasOwn(authorities, group) ? group : "";
  function update(query: string, authority: string) {
    setQuery(query);
    const url = new URL(location.href);
    for (const [key, value] of Object.entries({ q: query, authority }))
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    history.replaceState(null, "", url);
  }
  const matches = items.filter(
    (e) =>
      (!selected || e.authority === selected) &&
      [...Object.values(e.name), ...e.aliases].some((name) =>
        normalize(name).includes(normalize(q)),
      ),
  );
  return (
    <section className="space-y-5">
      <Input
        type="search"
        aria-label={t.search}
        placeholder={t.search}
        value={q}
        onChange={(e) => update(e.target.value, selected)}
      />
      <div className="row" role="group" aria-label={t.authority}>
        {["", ...Object.keys(authorities)].map((a) => (
          <Button
            key={a}
            variant={selected === a ? "primary" : "outline"}
            aria-pressed={selected === a}
            onClick={() => update(q, a)}
          >
            {a || t.all}
          </Button>
        ))}
        {(q || selected) && (
          <Button variant="ghost" onClick={() => update("", "")}>
            {t.reset}
          </Button>
        )}
      </div>
      <h2>
        <span role="status" aria-live="polite">
          {t.results} · {matches.length}
        </span>
      </h2>
      {matches.length ? (
        <ExamGrid items={matches} locale={locale} />
      ) : (
        <EmptyState message={t.none} />
      )}
    </section>
  );
}
