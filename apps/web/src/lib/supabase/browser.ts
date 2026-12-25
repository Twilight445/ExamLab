"use client";
import { createBrowserClient } from "@supabase/ssr";
import { publicSettings } from "./environment";
import type { Database } from "./database.types";

export function browserClient() {
  const { url, key } = publicSettings();
  return createBrowserClient<Database>(url, key, {
    cookieOptions: { secure: location.protocol === "https:" },
    auth: { detectSessionInUrl: false, autoRefreshToken: false },
  });
}
