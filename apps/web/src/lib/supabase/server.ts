import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { publicSettings } from "./environment";
import type { Database } from "./database.types";

// Read-only Server Components omit the response. Cookie writes require a Route Handler.
export async function serverClient(response?: Response) {
  const { url, key } = publicSettings();
  const store = await cookies();
  return createServerClient<Database>(url, key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: response
        ? (values, headers) => {
            for (const [name, value] of Object.entries(headers))
              response.headers.set(name, value);
            for (const { name, value, options } of values)
              store.set(name, value, options);
          }
        : undefined,
    },
  });
}
