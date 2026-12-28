import { ExamHub, hubMetadata } from "@/features/exams/hub";
export const generateMetadata = hubMetadata;
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return <ExamHub {...await params} />;
}
