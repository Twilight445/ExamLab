import { GuestPage, guestMeta } from "@/features/account/guest";
export const generateMetadata = () => guestMeta("resend");
export default async function Page({
  searchParams,
}: PageProps<"/verify-email">) {
  return <GuestPage operation="resend" next={(await searchParams).next} />;
}
