import { configured, currentUser } from "@/features/account/access";
import { validTargets } from "@/features/account/rules";
import { serverClient } from "@/lib/supabase/server";

function reply(status: number) {
  return Response.json(
    { ok: status === 200 },
    { status, headers: { "Cache-Control": "private, no-store" } },
  );
}
export async function POST(request: Request) {
  if (!configured()) return reply(503);
  if (
    request.headers.get("origin") !== process.env.APP_ORIGIN ||
    request.headers.get("content-type") !== "application/json"
  )
    return reply(403);
  const user = await currentUser();
  if (!user) return reply(401);
  const body = await request.json().catch(() => null);
  if (
    !body ||
    !validTargets([body.examId]) ||
    typeof body.selected !== "boolean"
  )
    return reply(400);
  const db = await serverClient();
  const { data, error } = await db.rpc("available_targets");
  if (error) return reply(503);
  const exam = data.find((row) => row.id === body.examId);
  if (!exam) return reply(404);
  const target = { user_id: user.id, exam_id: exam.id };
  const result = body.selected
    ? await db.from("user_target_exams").insert(target)
    : await db.from("user_target_exams").delete().match(target);
  if (result.error && !(body.selected && result.error.code === "23505"))
    return reply(result.error.code === "42501" ? 403 : 503);
  return reply(200);
}
