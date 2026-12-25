import { StudentPage, studentMeta } from "@/features/account/student";
import { destination } from "@/features/account/rules";
export const generateMetadata = () => studentMeta("settings");
export default async function Page({ searchParams }: PageProps<"/settings">) {
  const params = await searchParams;
  return (
    <StudentPage
      screen="settings"
      next={destination(params.next)}
      saved={params.saved === "1"}
    />
  );
}
