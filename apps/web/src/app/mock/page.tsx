import { requireUser } from "@/features/account/access";
import { prompts } from "@/features/mock/paper";
import { Mock } from "@/features/mock/mock";
import { language } from "@/config/locale";
export const metadata = {
  title: "Mixed practice mock | Odisha ExamLab",
  robots: { index: false, follow: false },
};
export default async function Page() {
  await requireUser("/mock");
  return (
    <Mock questions={prompts} odia={(await language()).locale === "or-IN"} />
  );
}
