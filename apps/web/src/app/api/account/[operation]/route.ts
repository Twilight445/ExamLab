import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { configured, currentUser } from "@/features/account/access";
import {
  destination,
  validEmail,
  validName,
  validPassword,
  validTargets,
} from "@/features/account/rules";
import { publicSettings } from "@/lib/supabase/environment";
import { serverClient } from "@/lib/supabase/server";

function reply(message: string, status = 200, next?: string) {
  return Response.json(
    { message, next },
    { status, headers: { "Cache-Control": "private, no-store" } },
  );
}
const invalid = () => reply("invalid", 400);
const unavailable = () => reply("failed", 503);
async function setLocale(locale: string) {
  (await cookies()).set("locale", locale, {
    path: "/",
    sameSite: "lax",
    maxAge: 31536000,
  });
}

export async function POST(
  request: Request,
  { params }: RouteContext<"/api/account/[operation]">,
) {
  if (!configured()) return unavailable();
  if (
    request.headers.get("origin") !== process.env.APP_ORIGIN ||
    request.headers.get("content-type") !== "application/json"
  )
    return reply("denied", 403);
  const { operation } = await params;
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body))
    return invalid();
  const field = (key: string): string =>
    typeof body[key] === "string" ? body[key] : "";
  const email = field("email").trim(),
    password = field("password"),
    name = field("name").trim(),
    display = field("display").trim(),
    locale = field("locale");
  const headers = new Headers();
  const result = await handle();
  headers.forEach((value, key) => result.headers.set(key, value));
  return result;

  async function handle() {
    try {
      const db = await serverClient(headers);
      if (operation === "logout") {
        const { error } = await db.auth.signOut({ scope: "local" });
        if (error) return unavailable();
        return reply("signedOut", 200, "/");
      }
      if (
        ["settings", "basic", "targets", "finish", "recover"].includes(
          operation,
        )
      ) {
        const user = await currentUser();
        if (!user) return reply("expired", 401);
        if (operation === "recover") {
          if (!user.email) return invalid();
          return await sendReset(user.email);
        }
        if (operation === "settings" && !validName(name)) return invalid();
        if (
          ["settings", "basic"].includes(operation) &&
          (!["en-IN", "or-IN"].includes(locale) ||
            (display && !validName(display, 80)))
        )
          return invalid();
        const targets = body.targets ?? [];
        if (!validTargets(targets)) return invalid();
        const { error } = await db.rpc("save_account", {
          p_action: operation,
          p_name: name,
          p_display: display,
          p_locale: locale,
          p_targets: targets,
        });
        if (error) return error.code === "23514" ? invalid() : unavailable();
        if (["basic", "settings"].includes(operation)) await setLocale(locale);
        if (operation === "settings")
          return reply("saved", 200, "/settings?saved=1");
        return reply(
          "saved",
          200,
          operation === "finish"
            ? destination(body.next)
            : "/onboarding?next=" + destination(body.next),
        );
      }
      if (operation === "confirm" || operation === "reset") {
        const token_hash = field("token");
        if (!/^[\w-]{32,256}$/.test(token_hash)) return reply("badLink", 400);
        if (operation === "reset" && !validPassword(password))
          return reply("weak", 400);
        // No request cookies or previously signed-in session can authorize this operation.
        const auth = temporaryAuth();
        const { data, error } = await auth.verifyOtp({
          type: operation === "reset" ? "recovery" : "signup",
          token_hash,
        });
        if (error || !data.session) return reply("badLink", 400);
        if (operation === "reset") {
          const changed = await auth.updateUser({ password });
          if (changed.error) {
            await auth.signOut({ scope: "local" });
            return reply("newLink", 400);
          }
        }
        const ended = await auth.signOut({
          scope: operation === "reset" ? "global" : "local",
        });
        if (ended.error) return unavailable();
        return reply(operation === "reset" ? "resetDone" : "verified");
      }
      if (!validEmail(email)) return invalid();
      if (operation === "forgot") return await sendReset(email);
      if (operation === "resend" || operation === "register") {
        const auth = temporaryAuth();
        if (operation === "register" && !validName(name)) return invalid();
        if (operation === "register" && !validPassword(password))
          return reply("weak", 400);
        const { error } =
          operation === "register"
            ? await auth.signUp({
                email,
                password,
                options: { data: { full_name: name } },
              })
            : await auth.resend({ type: "signup", email });
        if (error && (!error.status || error.status >= 500))
          return unavailable();
        if (error?.code === "weak_password") return reply("weak", 400);
        return reply(
          "sent",
          200,
          operation === "register" ? "/verify-email" : undefined,
        );
      }
      if (operation === "login" && password && password.length <= 1024) {
        const { data, error } = await db.auth.signInWithPassword({
          email,
          password,
        });
        if (error || !data.user.email_confirmed_at)
          return error?.status && error.status >= 500
            ? unavailable()
            : reply("credentials", 401);
        const next = destination(body.next);
        const { data: profile } = await db
          .from("profiles")
          .select("onboarding_completed_at,locale")
          .eq("id", data.user.id)
          .maybeSingle();
        if (profile) await setLocale(profile.locale);
        return reply(
          "saved",
          200,
          profile?.onboarding_completed_at ? next : "/onboarding?next=" + next,
        );
      }
      return invalid();
    } catch {
      return unavailable();
    }
  }
}
function temporaryAuth() {
  const { url, key } = publicSettings();
  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  }).auth;
}
async function sendReset(email: string) {
  const { error } = await temporaryAuth().resetPasswordForEmail(email);
  return error && (!error.status || error.status >= 500)
    ? unavailable()
    : reply("sent");
}
