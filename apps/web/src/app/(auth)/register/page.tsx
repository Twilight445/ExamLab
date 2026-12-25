import { GuestPage, guestMeta } from "@/features/account/guest";
export const generateMetadata = () => guestMeta("register");
export default async function Page({ searchParams }: PageProps<"/register">) {
  return <GuestPage operation="register" next={(await searchParams).next} />;
}
