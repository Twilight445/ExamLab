import { GuestPage, guestMeta } from "@/features/account/guest";
export const generateMetadata = () => guestMeta("login");
export default async function Page({ searchParams }: PageProps<"/login">) {
  return <GuestPage operation="login" next={(await searchParams).next} />;
}
