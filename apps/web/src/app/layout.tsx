import "@fontsource-variable/inter";
import "@fontsource-variable/noto-sans-oriya";
import "@/styles/global.css";
import "@/styles/shell.css";
import { ThemeProvider } from "next-themes";
import { language } from "@/config/locale";
import { site } from "@/config/site";
export const metadata = { title: site.name };
export const viewport = { viewportFit: "cover" };
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { locale, t } = await language();
  return (
    <html lang={locale} suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system">
          <a href="#main" className="skip">
            {t.skip}
          </a>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
