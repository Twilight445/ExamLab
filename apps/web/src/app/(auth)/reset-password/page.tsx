import { GuestPage, guestMeta } from "@/features/account/guest";
export const generateMetadata = () => guestMeta("reset");
export default async function Page({
  searchParams,
}: PageProps<"/reset-password">) {
  return <GuestPage operation="reset" next={(await searchParams).next} />;
}
