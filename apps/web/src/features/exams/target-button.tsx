"use client";

import { useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Plus, Minus } from "lucide-react";
import { dictionary, type Locale } from "@/config/copy";
import { Button } from "@/components/ui/base";

export function TargetButton({
  id,
  title,
  selected,
  locale,
}: {
  id: string;
  title: string;
  selected: boolean;
  locale: Locale;
}) {
  const router = useRouter();
  const path = usePathname();
  const t = dictionary(locale);
  const [pending, start] = useTransition();
  const [notice, setNotice] = useState<
    "addedExam" | "removedExam" | "saveIssue" | "login"
  >();
  function change() {
    if (pending) return;
    setNotice(undefined);
    start(async () => {
      try {
        const response = await fetch("/api/student/targets", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ examId: id, selected: !selected }),
        });
        if (response.status === 401) {
          setNotice("login");
          return;
        }
        if (!response.ok || !(await response.json()).ok) {
          setNotice("saveIssue");
          return;
        }
        setNotice(selected ? "removedExam" : "addedExam");
        router.refresh();
      } catch {
        setNotice("saveIssue");
      }
    });
  }
  return (
    <div className="max-w-full space-y-2">
      <Button
        variant={selected ? "outline" : "primary"}
        disabled={pending}
        onClick={change}
      >
        {selected ? <Minus size={18} /> : <Plus size={18} />}
        {pending ? t.savingExam : selected ? t.removeExam : t.addExam}
        <span className="sr-only">{title}</span>
      </Button>
      <div role="status" className="text-sm">
        {notice === "login" ? (
          <a
            className="action"
            href={"/login?next=" + encodeURIComponent(path)}
          >
            {t.login}
          </a>
        ) : (
          notice && t[notice]
        )}
      </div>
    </div>
  );
}
