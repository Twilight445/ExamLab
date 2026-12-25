"use client";
import { useEffect } from "react";
export function SessionSync({ signedIn }: { signedIn: boolean }) {
  useEffect(() => {
    const changed = (event: StorageEvent) => {
      if (event.key === "account-change") location.reload();
    };
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) location.reload();
    };
    async function check() {
      if (signedIn && document.visibilityState === "visible") {
        const { browserClient } = await import("@/lib/supabase/browser");
        const { error } = await browserClient().auth.getUser();
        if (error && [401, 403].includes(error.status ?? 0)) location.reload();
      }
    }
    window.addEventListener("storage", changed);
    window.addEventListener("pageshow", restore);
    document.addEventListener("visibilitychange", check);
    return () => {
      window.removeEventListener("storage", changed);
      window.removeEventListener("pageshow", restore);
      document.removeEventListener("visibilitychange", check);
    };
  }, [signedIn]);
  return null;
}
