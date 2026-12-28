import "server-only";
import { serverClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/database.types";
import { resources } from "@/config/copy";
import { authorities, type ExamCatalogEntry } from "./catalog";

export interface ExamRepository {
  listExams(): Promise<ExamCatalogEntry[]>;
  getExamBySlug(slug: string): Promise<ExamCatalogEntry | undefined>;
}
const columns =
  "slug, authority, category, name_en, name_or, summary_en, summary_or, aliases";
type Family = Database["public"]["Tables"]["exam_families"]["Row"];
function isAuthority(value: string): value is keyof typeof authorities {
  return Object.hasOwn(authorities, value);
}
function mapFamily(
  row: Omit<Family, "id" | "published" | "development_only">,
): ExamCatalogEntry {
  const { authority, category } = row;
  if (
    !isAuthority(authority) ||
    !(
      category === "category" ||
      category === "exam" ||
      category === "series" ||
      category === "teaching"
    ) ||
    !row.aliases.every((a) => typeof a === "string")
  )
    throw new Error("Unsupported exam family");
  return {
    authority,
    category,
    slug: row.slug,
    name: { "en-IN": row.name_en, "or-IN": row.name_or },
    summary: { "en-IN": row.summary_en, "or-IN": row.summary_or },
    aliases: row.aliases,
    status: "planned",
    resources,
  };
}
export async function databaseExams(): Promise<ExamRepository> {
  const db = await serverClient();
  const query = () =>
    db
      .from("exam_families")
      .select(columns)
      .eq("published", true)
      .eq("development_only", false);
  return {
    async listExams() {
      const { data, error } = await query().order("slug");
      if (error) throw new Error("Exam catalog unavailable");
      return data.map(mapFamily);
    },
    async getExamBySlug(slug) {
      const { data, error } = await query().eq("slug", slug).maybeSingle();
      if (error) throw new Error("Exam lookup failed");
      return data ? mapFamily(data) : undefined;
    },
  };
}

export async function targetExams(
  db: Awaited<ReturnType<typeof serverClient>>,
) {
  const [options, selected] = await Promise.all([
    db.rpc("available_targets"),
    db.from("user_target_exams").select("exam_id"),
  ]);
  if (options.error || selected.error) return null;
  const ids = new Set(selected.data.map((row) => row.exam_id));
  return options.data.map((option) => ({
    ...option,
    selected: ids.has(option.id),
  }));
}

// Resolve actual database slugs by UUID. Family names are localized display text.
export async function studentExams(
  db: Awaited<ReturnType<typeof serverClient>>,
) {
  const targets = await targetExams(db);
  if (!targets?.length) return targets === null ? null : [];
  const { data, error } = await db
    .from("exams")
    .select(
      "id,slug,exam_families!inner(slug,authority,exam_authorities!inner(name))",
    )
    .in(
      "id",
      targets.map((target) => target.id),
    );
  if (error) return null;
  const rows = new Map(data.map((row) => [row.id, row]));
  return targets.flatMap((target) => {
    const row = rows.get(target.id);
    if (!row) return [];
    const family = row.exam_families;
    return [
      {
        ...target,
        slug: row.slug,
        familySlug: family.slug,
        authority: family.authority,
        organization: family.exam_authorities.name,
      },
    ];
  });
}
export type StudentExam = NonNullable<
  Awaited<ReturnType<typeof studentExams>>
>[number];
