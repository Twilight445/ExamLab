import { GuestPage, guestMeta } from "@/features/account/guest";
export const generateMetadata = () => guestMeta("confirm");
export default async function Page({
  searchParams,
}: PageProps<"/auth/confirm">) {
  return <GuestPage operation="confirm" next={(await searchParams).next} />;
}
