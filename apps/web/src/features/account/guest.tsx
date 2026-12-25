import { redirect } from "next/navigation";
import { UserRound, MailCheck, KeyRound } from "lucide-react";
import { language, meta } from "@/config/locale";
import { Card, Alert } from "@/components/ui/base";
import { messages } from "./messages";
import { AccountForm, type Guest } from "./form";
import { configured, currentUser } from "./access";
import { destination } from "./rules";
const titles = {
  login: "welcome",
  register: "join",
  resend: "pending",
  confirm: "confirm",
  forgot: "forgotLink",
  reset: "reset",
} as const;
export async function guestMeta(op: Guest) {
  const m = messages((await language()).locale);
  return meta(m[titles[op]], m.access, true);
}
export async function GuestPage({
  operation: op,
  next,
}: {
  operation: Guest;
  next: unknown;
}) {
  if (op !== "reset" && op !== "confirm" && (await currentUser()))
    redirect(destination(next));
  const { locale } = await language(),
    m = messages(locale);
  const Icon =
    op === "confirm" || op === "resend"
      ? MailCheck
      : op === "forgot" || op === "reset"
        ? KeyRound
        : UserRound;
  return (
    <main id="main" className="mx-auto w-[92%] max-w-md py-10 sm:py-16">
      <Card>
        <div className="mb-5 flex items-center gap-2 text-sm font-semibold text-[var(--primary)]">
          <Icon size={20} />
          {m.access}
        </div>
        <h1 className="mb-4 text-3xl">{m[titles[op]]}</h1>
        {op === "resend" && <p className="secondary mb-4 text-sm">{m.sent}</p>}
        {configured() ? (
          <AccountForm
            operation={op}
            locale={locale}
            next={destination(next)}
          />
        ) : (
          <Alert>{m.failed}</Alert>
        )}
        <div className="mt-6 space-y-3 border-t pt-5 text-center text-sm [&_a]:font-semibold [&_a]:text-[var(--primary)]">
          {op === "confirm" && (
            <p>
              <a href="/verify-email">{m.resend}</a>
            </p>
          )}
          {op === "reset" && (
            <p>
              <a href="/forgot-password">{m.forgot}</a>
            </p>
          )}
          {op === "login" ? (
            <>
              <p>
                {m.first} <a href="/register">{m.register}</a>
              </p>
              <p>
                <a href="/verify-email">{m.resend}</a>
              </p>
            </>
          ) : (
            <p>
              {op === "register" && m.already + " "}
              <a href="/login">{m.login}</a>
            </p>
          )}
        </div>
      </Card>
    </main>
  );
}
