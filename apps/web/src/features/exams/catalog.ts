import { resources, type Locale } from "@/config/copy";
export const authorities = {
  OPSC: "Odisha Public Service Commission",
  OSSC: "Odisha Staff Selection Commission",
  OSSSC: "Odisha Sub-ordinate Staff Selection Commission",
  OAVS: "Odisha Adarsha Vidyalaya Sangathan",
};
type Localized = Record<Locale, string>;
export type ExamCatalogEntry = {
  slug: string;
  authority: keyof typeof authorities;
  category: "exam" | "series" | "category" | "teaching";
  name: Localized;
  summary: Localized;
  aliases: string[];
  status: "planned";
  resources: readonly (typeof resources)[number][];
};
const common = { status: "planned", resources } as const;
const catalog: ExamCatalogEntry[] = [
  {
    ...common,
    slug: "opsc-aso",
    authority: "OPSC",
    category: "exam",
    name: { "en-IN": "OPSC ASO", "or-IN": "ଓପିଏସ୍‌ସି ଏଏସ୍‌ଓ" },
    summary: {
      "en-IN": "Assistant Section Officer recruitment in Odisha.",
      "or-IN": "ଓଡ଼ିଶାରେ ସହକାରୀ ସେକ୍ସନ ଅଫିସର ନିଯୁକ୍ତି।",
    },
    aliases: ["Assistant Section Officer"],
  },
  {
    ...common,
    slug: "ossc-cgl",
    authority: "OSSC",
    category: "series",
    name: { "en-IN": "OSSC CGL", "or-IN": "ଓଏସ୍‌ଏସ୍‌ସି ସିଜିଏଲ୍" },
    summary: {
      "en-IN": "Combined Graduate Level examinations for state posts.",
      "or-IN": "ରାଜ୍ୟ ପଦବୀ ପାଇଁ ମିଳିତ ସ୍ନାତକ ସ୍ତରୀୟ ପରୀକ୍ଷା।",
    },
    aliases: ["Combined Graduate Level"],
  },
  {
    ...common,
    slug: "osssc-recruitment",
    authority: "OSSSC",
    category: "category",
    name: { "en-IN": "OSSSC Recruitment", "or-IN": "ଓଏସ୍‌ଏସ୍‌ଏସ୍‌ସି ନିଯୁକ୍ତି" },
    summary: {
      "en-IN":
        "Multiple recruitment exams. Each notification has its own requirements and pattern.",
      "or-IN": "ବିଭିନ୍ନ ନିଯୁକ୍ତି ପରୀକ୍ଷା। ପ୍ରତ୍ୟେକ ବିଜ୍ଞପ୍ତିର ଯୋଗ୍ୟତା ଓ ଢାଞ୍ଚା ଅଲଗା।",
    },
    aliases: ["recruitment examinations"],
  },
  {
    ...common,
    slug: "oavs-tgt-social-studies",
    authority: "OAVS",
    category: "teaching",
    name: {
      "en-IN": "OAVS TGT Social Studies",
      "or-IN": "ଓଏଭିଏସ୍ ଟିଜିଟି ସାମାଜିକ ବିଜ୍ଞାନ",
    },
    summary: {
      "en-IN":
        "Social Studies teacher recruitment for Odisha Adarsha Vidyalayas.",
      "or-IN": "ଓଡ଼ିଶା ଆଦର୍ଶ ବିଦ୍ୟାଳୟ ପାଇଁ ସାମାଜିକ ବିଜ୍ଞାନ ଶିକ୍ଷକ ନିଯୁକ୍ତି।",
    },
    aliases: ["Trained Graduate Teacher"],
  },
];
export const listExams = () => catalog;
export const getExamBySlug = (slug: string) =>
  catalog.find((item) => item.slug === slug);
