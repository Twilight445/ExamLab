import { currentUser, configured } from "@/features/account/access";
import { serverClient } from "@/lib/supabase/server";
import { grade } from "@/features/mock/paper";
import type { Attempt } from "@/features/mock/model";
export async function POST(request: Request) {
  const reply = (value: unknown, status = 200) =>
    Response.json(value, {
      status,
      headers: { "Cache-Control": "private, no-store" },
    });
  if (
    !configured() ||
    request.headers.get("origin") !== process.env.APP_ORIGIN ||
    request.headers.get("content-type") !== "application/json"
  )
    return reply({}, 403);
  if (!(await currentUser())) return reply({}, 401);
  const b = await request.json().catch(() => null);
  if (!b || !["read", "start", "submit", "save"].includes(b.op))
    return reply({}, 400);
  const write = b.op === "save" || b.op === "submit";
  if (write && (typeof b.id !== "string" || !/^[a-f0-9-]{36}$/.test(b.id)))
    return reply({}, 400);
  if (
    b.op === "save" &&
    (!Number.isInteger(b.item) ||
      typeof b.flagged !== "boolean" ||
      (b.choice !== null && !Number.isInteger(b.choice)))
  )
    return reply({}, 400);
  const db = await serverClient();
  const { data, error } = await db.rpc("practice_mock", {
    op: b.op,
    attempt: write ? b.id : undefined,
    ...(b.op === "save"
      ? { item: b.item, choice: b.choice ?? undefined, flagged: b.flagged }
      : {}),
  });
  if (error) return reply({}, error.code === "42501" ? 403 : 400);
  const state = data as unknown as Attempt;
  return reply(state.done ? { ...state, result: grade(state.answers) } : state);
}
