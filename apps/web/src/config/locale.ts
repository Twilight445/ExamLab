import { cookies } from "next/headers";
import { site } from "./site";
import { dictionary, type Locale } from "./copy";
export async function language() {
  const locale: Locale =
    (await cookies()).get("locale")?.value === "or-IN" ? "or-IN" : site.locale;
  return { locale, t: dictionary(locale) };
}
export function meta(title: string, description: string, hidden = false) {
  return {
    title: title + " | " + site.name,
    description,
    openGraph: { title, description, siteName: site.name },
    robots: hidden ? { index: false, follow: false } : undefined,
  };
}
