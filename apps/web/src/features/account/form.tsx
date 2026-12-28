"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Alert, Button, Input, Label } from "@/components/ui/base";
import type { Locale } from "@/config/copy";
import { messages, type Message } from "./messages";
import { validEmail, validName, validPassword } from "./rules";

export type Guest =
  "register" | "login" | "forgot" | "resend" | "confirm" | "reset";
type Operation =
  Guest | "settings" | "basic" | "targets" | "finish" | "recover" | "logout";
export function AccountForm({
  operation: op,
  locale,
  children,
  next,
}: {
  operation: Operation;
  locale: Locale;
  children?: ReactNode;
  next?: string;
}) {
  const m = messages(locale);
  const [visible, show] = useState(false),
    [pending, setPending] = useState(false),
    [feedback, setFeedback] = useState<Message>(),
    [seconds, setSeconds] = useState(0);
  const token = useRef(""),
    busy = useRef(false);
  // The server-rendered form has no native POST endpoint. Wait for the
  // submit handler and any callback fragment before enabling submission.
  const [ready, setReady] = useState(false);
  const callback = op === "confirm" || op === "reset";
  useEffect(() => {
    if (callback && !token.current) {
      token.current =
        new URLSearchParams(location.hash.slice(1)).get("token_hash") ?? "";
      history.replaceState(history.state, "", location.pathname);
      if (!token.current) queueMicrotask(() => setFeedback("badLink"));
    }
    queueMicrotask(() => setReady(true));
  }, [callback]);
  useEffect(() => {
    if (seconds > 0) {
      const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [seconds]);
  const done = feedback === "verified" || feedback === "resetDone";
  if (done) return <p role="status">{m[feedback]}</p>;
  if (feedback === "badLink" || feedback === "newLink")
    return <Alert>{m[feedback]}</Alert>;
  const password = op === "register" || op === "reset" || op === "login";
  return (
    <form
      className="space-y-4"
      method="post"
      aria-busy={pending}
      onSubmit={async (event) => {
        event.preventDefault();
        if (busy.current || seconds) return;
        const data = new FormData(event.currentTarget);
        const fields = Object.fromEntries(data);
        if (
          (fields.email && !validEmail(String(fields.email).trim())) ||
          (fields.name && !validName(String(fields.name))) ||
          (fields.display && !validName(String(fields.display), 80))
        )
          return setFeedback("invalid");
        if (
          password &&
          op !== "login" &&
          !validPassword(String(fields.password))
        )
          return setFeedback("weak");
        busy.current = true;
        setPending(true);
        setFeedback(undefined);
        try {
          const response = await fetch("/api/account/" + op, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...fields,
              targets: data.getAll("target"),
              next,
              token: token.current,
            }),
          });
          const result = await response.json();
          if (response.ok && result.next) {
            if (["login", "logout"].includes(op)) notifyTabs();
            location.replace(result.next);
            return;
          }
          if (response.ok && op === "reset") notifyTabs();
          if (result.message === "sent") setSeconds(60);
          setFeedback(
            Object.hasOwn(m, result.message) ? result.message : "failed",
          );
        } catch {
          setFeedback("failed");
        }
        busy.current = false;
        setPending(false);
      }}
    >
      {children}
      {op === "register" && (
        <div>
          <Label htmlFor="name">{m.name}</Label>
          <Input
            name="name"
            id="name"
            required
            maxLength={100}
            autoComplete="name"
          />
        </div>
      )}
      {["register", "login", "forgot", "resend"].includes(op) && (
        <div>
          <Label htmlFor="email">{m.email}</Label>
          <Input
            required
            name="email"
            id="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            autoCapitalize="none"
          />
        </div>
      )}
      {password && (
        <div>
          <Label htmlFor="password">
            {op === "reset" ? m.newPassword : m.password}
          </Label>
          <div className="relative">
            <Input
              required
              name="password"
              id="password"
              type={visible ? "text" : "password"}
              className="field pr-12!"
              autoComplete={
                op === "login" ? "current-password" : "new-password"
              }
              minLength={op === "login" ? 1 : 12}
              aria-describedby={op === "login" ? undefined : "hint"}
            />
            <button
              type="button"
              className="icon-btn absolute top-0 right-0"
              aria-label={visible ? m.hide : m.show}
              onClick={() => show(!visible)}
            >
              {visible ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>
          {op !== "login" && (
            <p id="hint" className="caption mt-2">
              {m.weak}
            </p>
          )}
          {op === "login" && (
            <a
              className="mt-3 inline-block text-sm font-medium text-[var(--primary)]"
              href="/forgot-password"
            >
              {m.forgotLink}
            </a>
          )}
        </div>
      )}
      {feedback &&
        (feedback === "sent" ? (
          <p role="status">{m.sent}</p>
        ) : (
          <Alert>
            {m[feedback]}
            {feedback === "expired" && (
              <a href="/login" className="block underline">
                {m.login}
              </a>
            )}
          </Alert>
        ))}
      <Button
        type="submit"
        variant={op === "logout" || op === "recover" ? "outline" : "primary"}
        className="w-full"
        disabled={!ready || pending || seconds > 0}
      >
        {pending ? m.working : m[op]}
        {seconds > 0 && " (" + seconds + ")"}
      </Button>
    </form>
  );
}
function notifyTabs() {
  try {
    localStorage.setItem("account-change", String(Date.now()));
  } catch {
    /* Storage may be disabled. */
  }
}
