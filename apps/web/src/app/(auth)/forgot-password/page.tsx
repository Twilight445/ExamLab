import { GuestPage, guestMeta } from "@/features/account/guest";
export const generateMetadata = () => guestMeta("forgot");
export default async function Page({
  searchParams,
}: PageProps<"/forgot-password">) {
  return <GuestPage operation="forgot" next={(await searchParams).next} />;
}
