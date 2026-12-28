"use client";
import { useRouter } from "next/navigation";
import { useState, useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { PageContainer } from "@/components/layout/page";
import { Button, Card } from "@/components/ui/base";
import type { Attempt } from "./model";

export function Mock({
  questions,
  odia,
}: {
  questions: { stem: string; options: string[] }[];
  odia: boolean;
}) {
  const t = (en: string, or: string) => (odia ? or : en);
  const [a, set] = useState<Attempt | null>(null);
  const [i, go] = useState(0);
  const [busy, wait] = useState(true);
  const router = useRouter();
  const lock = useRef(false);
  const [error, fail] = useState(false);
  const [confirm, ask] = useState(false);
  const [seconds, tick] = useState(0);
  const [deadline, time] = useState(0);
  const send = useCallback(
    async (op: string, body: object = {}) => {
      if (lock.current) return;
      lock.current = true;
      wait(true);
      fail(false);
      try {
        const res = await fetch("/api/mock", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ op, ...body }),
          signal: AbortSignal.timeout(15000),
        });
        if (res.status === 401) {
          router.replace("/login?next=/mock");
          return;
        }
        if (!res.ok) throw Error();
        const data: Attempt = await res.json();
        set(data.id ? data : null);
        if (op !== "save") {
          go(data.position ?? 0);
          ask(false);
        }
        if (!data.id || data.done) time(0);
        else if (op !== "save") {
          tick(data.remaining);
          time(Date.now() + data.remaining * 1000);
        }
      } catch {
        fail(true);
      } finally {
        lock.current = false;
        wait(false);
      }
    },
    [router],
  );
  useEffect(() => {
    queueMicrotask(() => void send("read"));
  }, [send]);
  useEffect(() => {
    if (!deadline || error) return;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      tick(left);
      if (!left) void send("read");
    }, 500);
    return () => clearInterval(timer);
  }, [deadline, error, send]);
  const n = questions.length,
    q = questions[i];
  const answered = Object.values(a?.answers ?? {}).filter(
    (x) => x != null,
  ).length;
  const marked = Object.values(a?.flags ?? {}).filter(Boolean).length;
  const save = (choice: number | null, flagged: boolean) => {
    if (!a || lock.current) return;
    set({
      ...a,
      answers: { ...a.answers, [i]: choice },
      flags: { ...a.flags, [i]: flagged },
    });
    void send("save", { id: a.id, item: i, choice, flagged });
  };
  const start = (
    <Button disabled={busy} onClick={() => send("start")}>
      {a ? t("Retake mock", "ପୁଣି ଦିଅନ୍ତୁ") : t("Start mock", "ଆରମ୍ଭ କରନ୍ତୁ")}
    </Button>
  );
  return (
    <PageContainer>
      <header className="space-y-3">
        <Link className="underline" href="/dashboard">
          ← {t("Dashboard", "ଡ୍ୟାସବୋର୍ଡ")}
        </Link>
        <h1>{t("Mixed practice mock", "ମିଶ୍ର ଅଭ୍ୟାସ ପରୀକ୍ଷା")}</h1>
        <p>
          {t(
            "English · AI-generated practice · Editorial review pending · Unofficial",
            "ଇଂରାଜୀ · AI ତିଆରି ଅଭ୍ୟାସ · ସମୀକ୍ଷା ବାକି · ଅଣସରକାରୀ",
          )}
        </p>
      </header>
      {error ? (
        <Card>
          <p role="alert">
            {t(
              "Could not sync. Reload saved answers. The timer continues.",
              "ସଂଯୋଗ ବିଫଳ। ସଞ୍ଚିତ ଉତ୍ତର ପୁଣି ଲୋଡ୍ କରନ୍ତୁ। ସମୟ ଚାଲୁଛି।",
            )}
          </p>
          <Button onClick={() => send("read")}>{t("Reload", "ପୁଣି ଲୋଡ୍")}</Button>
        </Card>
      ) : !a ? (
        busy ? (
          <p role="status">{t("Loading…", "ଲୋଡ୍ ହେଉଛି…")}</p>
        ) : (
          <Card>
            <div className="space-y-5">
              <h2>{t("20 questions · 20 minutes", "୨୦ ପ୍ରଶ୍ନ · ୨୦ ମିନିଟ୍")}</h2>
              <p>Odisha GK · Mathematics · Reasoning · English</p>
              <p>
                {t(
                  "One mark per correct answer. No penalty for wrong or skipped answers. Answers save automatically. Leaving does not pause the timer. Saved answers are final when time runs out.",
                  "ଠିକ୍ ଉତ୍ତର ପାଇଁ ୧ ମାର୍କ। ଭୁଲ୍ ବା ଛାଡ଼ିଥିବା ପ୍ରଶ୍ନରେ କଟିବ ନାହିଁ। ଉତ୍ତର ଆପେ ସଞ୍ଚୟ ହୁଏ। ବାହାରିଲେ ସମୟ ଅଟକିବ ନାହିଁ। ସମୟ ସରିଲେ ସଞ୍ଚିତ ଉତ୍ତର ଚୂଡ଼ାନ୍ତ।",
                )}
              </p>
              {start}
            </div>
          </Card>
        )
      ) : a.result ? (
        <section className="space-y-5">
          <h2>
            {t("Score", "ମାର୍କ")} {a.result.score}/{n}
          </h2>
          <p>
            {a.result.score} {t("correct", "ଠିକ୍")} · {answered - a.result.score}{" "}
            {t("wrong", "ଭୁଲ୍")} · {n - answered} {t("skipped", "ଛାଡ଼ିଛନ୍ତି")}
          </p>
          {start}
          {a.result.review.map(({ chosen, correct, why }, j) => (
            <Card key={j}>
              <div className="space-y-2" lang="en">
                <h3>
                  {j + 1}. {questions[j].stem}
                </h3>
                <p>
                  Your answer (
                  {chosen === null
                    ? "skipped"
                    : chosen === correct
                      ? "correct"
                      : "wrong"}
                  ): {chosen === null ? "—" : questions[j].options[chosen]}
                </p>
                <strong>Correct answer: {questions[j].options[correct]}</strong>
                <p>{why}</p>
              </div>
            </Card>
          ))}
        </section>
      ) : (
        <section className="space-y-5">
          <div className="flex flex-wrap justify-between gap-2 font-semibold">
            <span>
              {answered}/{n} {t("answered", "ଉତ୍ତର")} · {marked} ⚑
            </span>
            <span role="timer" className="tabular-nums">
              {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
            </span>
          </div>
          <fieldset disabled={busy || !seconds} className="min-w-0 space-y-5">
            {confirm ? (
              <Card>
                <h2>{t("Submit now?", "ଜମା କରିବେ?")}</h2>
                <p className="my-4">
                  {n - answered}{" "}
                  {t(
                    "unanswered. Submission is final.",
                    "ବାକି। ଜମା ପରେ ବଦଳାଇ ପାରିବେ ନାହିଁ।",
                  )}
                </p>
                <Button variant="outline" onClick={() => ask(false)}>
                  {t("Go back", "ଫେରନ୍ତୁ")}
                </Button>{" "}
                <Button onClick={() => send("submit", { id: a.id })}>
                  {t("Confirm submission", "ଜମା କରନ୍ତୁ")}
                </Button>
              </Card>
            ) : (
              <div className="grid items-start gap-6 lg:grid-cols-[1fr_21rem]">
                <Card>
                  <fieldset lang="en">
                    <legend
                      className="mb-5 text-xl font-semibold"
                      aria-live="polite"
                    >
                      {i + 1}. {q.stem}
                    </legend>
                    {q.options.map((option, j) => (
                      <label
                        key={j}
                        className="mb-3 flex cursor-pointer items-center gap-3 rounded-xl border p-4 has-checked:border-[var(--primary)]"
                      >
                        <input
                          type="radio"
                          name="answer"
                          checked={a.answers[i] === j}
                          onChange={() => save(j, !!a.flags[i])}
                        />
                        {option}
                      </label>
                    ))}
                  </fieldset>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      aria-pressed={!!a.flags[i]}
                      onClick={() => save(a.answers[i] ?? null, !a.flags[i])}
                    >
                      {a.flags[i]
                        ? t("Remove flag", "ଚିହ୍ନ ହଟାନ୍ତୁ")
                        : t("Flag for review", "ଚିହ୍ନ ଦିଅନ୍ତୁ")}
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => save(null, !!a.flags[i])}
                    >
                      {t("Clear", "ଲିଭାନ୍ତୁ")}
                    </Button>
                  </div>
                  <div className="mt-6 flex justify-between">
                    <Button
                      variant="outline"
                      disabled={!i}
                      onClick={() => go(i - 1)}
                    >
                      {t("Previous", "ପୂର୍ବ")}
                    </Button>
                    <Button
                      onClick={() => (i === n - 1 ? ask(true) : go(i + 1))}
                    >
                      {i === n - 1 ? t("Finish", "ଶେଷ") : t("Next", "ପରେ")}
                    </Button>
                  </div>
                </Card>
                <Card>
                  <p className="mb-4">
                    {t("✓ Answered · ⚑ Review", "✓ ଉତ୍ତର · ⚑ ସମୀକ୍ଷା")}
                  </p>
                  <div className="mb-5 grid grid-cols-4 gap-2">
                    {questions.map((_, j) => (
                      <button
                        type="button"
                        key={j}
                        aria-current={i === j ? "step" : undefined}
                        className="min-h-11 rounded-lg border aria-current:border-[var(--primary)] aria-current:font-bold"
                        onClick={() => go(j)}
                      >
                        {j + 1}
                        {a.answers[j] != null ? "✓" : ""}
                        {a.flags[j] ? "⚑" : ""}
                      </button>
                    ))}
                  </div>
                  <Button onClick={() => ask(true)}>
                    {t("Submit mock", "ଜମା ଦିଅନ୍ତୁ")}
                  </Button>
                </Card>
              </div>
            )}
          </fieldset>
          <p role="status">
            {busy ? t("Saving…", "ସଞ୍ଚୟ ଚାଲିଛି…") : t("Saved", "ସଞ୍ଚିତ")}
          </p>
        </section>
      )}
    </PageContainer>
  );
}
