import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { serverClient } from "@/lib/supabase/server";
import { publicSettings } from "@/lib/supabase/environment";
import { destination, permitted, type Permission } from "./rules";

export function configured() {
  try {
    publicSettings();
    const url = new URL(process.env.APP_ORIGIN ?? "");
    return (
      url.origin === process.env.APP_ORIGIN &&
      (url.protocol === "https:" ||
        (url.protocol === "http:" &&
          ["localhost", "127.0.0.1"].includes(url.hostname)))
    );
  } catch {
    return false;
  }
}
export const currentUser = cache(async () => {
  if (!configured()) return null;
  try {
    const db = await serverClient();
    const {
      data: { user },
      error,
    } = await db.auth.getUser();
    return !error && user?.email_confirmed_at ? user : null;
  } catch {
    return null;
  }
});
export async function requireUser(path: string) {
  const user = await currentUser();
  if (!user) redirect("/login?next=" + destination(path));
  return user;
}
export async function requirePermission(permission: Permission) {
  if (!(await currentUser())) return 401;
  const { data, error } = await (await serverClient()).rpc("my_roles");
  if (error) return 503;
  return permitted(data, permission) ? 200 : 403;
}
export async function account(path: string) {
  const user = await requireUser(path);
  const db = await serverClient();
  const read = () =>
    db.from("profiles").select("*").eq("id", user.id).maybeSingle();
  let result = await read();
  if (!result.data && !result.error) {
    await db.rpc("ensure_profile");
    result = await read();
  }
  return { user, profile: result.data, db };
}
