import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { publicSettings } from "./environment";
import type { Database } from "./database.types";

// Read-only Server Components omit the headers. Cookie writes require a Route Handler.
export async function serverClient(outgoing?: Headers) {
  const { url, key } = publicSettings();
  const store = await cookies();
  return createServerClient<Database>(url, key, {
    cookieOptions: {
      secure: process.env.APP_ORIGIN?.startsWith("https://") ?? false,
    },
    cookies: {
      getAll: () => store.getAll(),
      setAll: outgoing
        ? (values, headers) => {
            for (const [name, value] of Object.entries(headers))
              outgoing.set(name, value);
            for (const { name, value, options } of values)
              store.set(name, value, options);
          }
        : () => {
            /* Only Proxy and Route Handlers may write cookies. */
          },
    },
  });
}
