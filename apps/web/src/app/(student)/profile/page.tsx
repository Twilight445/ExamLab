import { StudentPage, studentMeta } from "@/features/account/student";
import { destination } from "@/features/account/rules";
export const generateMetadata = () => studentMeta("profile");
export default async function Page({ searchParams }: PageProps<"/profile">) {
  const params = await searchParams;
  return (
    <StudentPage
      screen="profile"
      next={destination(params.next)}
      saved={params.saved === "1"}
    />
  );
}
