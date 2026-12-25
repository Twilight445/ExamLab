import { StudentPage, studentMeta } from "@/features/account/student";
import { destination } from "@/features/account/rules";
export const generateMetadata = () => studentMeta("onboarding");
export default async function Page({ searchParams }: PageProps<"/onboarding">) {
  const params = await searchParams;
  return (
    <StudentPage
      screen="onboarding"
      next={destination(params.next)}
      saved={params.saved === "1"}
    />
  );
}
