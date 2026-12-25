export const site = { name: "Odisha ExamLab", locale: "en-IN" } as const;
export const messages = {
  "en-IN": { welcome: "Welcome to Odisha ExamLab" },
  "or-IN": { welcome: "ଓଡ଼ିଶା ଏଗ୍ଜାମଲ୍ୟାବ୍‌କୁ ସ୍ୱାଗତ" },
} satisfies Record<"en-IN" | "or-IN", { welcome: string }>;
