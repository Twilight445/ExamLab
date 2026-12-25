import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { publicSettings } from "@/lib/supabase/environment";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  if (request.cookies.getAll().some(({ name }) => name.startsWith("sb-"))) {
    try {
      const { url, key } = publicSettings();
      const db = createServerClient(url, key, {
        cookieOptions: {
          secure: process.env.APP_ORIGIN?.startsWith("https://") ?? false,
        },
        cookies: {
          getAll: () => request.cookies.getAll(),
          setAll(values, headers) {
            for (const { name, value } of values)
              request.cookies.set(name, value);
            response = NextResponse.next({ request });
            for (const { name, value, options } of values)
              response.cookies.set(name, value, options);
            for (const [name, value] of Object.entries(headers))
              response.headers.set(name, value);
          },
        },
      });
      await db.auth.getClaims();
    } catch {
      /* Protected operations independently validate the user. */
    }
  }
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|robots.txt).*)"],
};
