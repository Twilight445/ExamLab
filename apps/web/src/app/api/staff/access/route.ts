import { requirePermission } from "@/features/account/access";
export async function GET() {
  const status = await requirePermission("staff");
  return Response.json(
    { allowed: status === 200 },
    { status, headers: { "Cache-Control": "private, no-store" } },
  );
}
