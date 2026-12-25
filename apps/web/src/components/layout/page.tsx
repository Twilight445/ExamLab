import type { ReactNode } from "react";
export function PageContainer({ children }: { children: ReactNode }) {
  return (
    <main id="main" className="wrap space-y-8 py-10 sm:py-14">
      {children}
    </main>
  );
}
export function PageHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <header>
      <h1>{title}</h1>
      <p className="mt-3 text-[var(--secondary)]">{description}</p>
    </header>
  );
}
export function SectionHeader({ children }: { children: ReactNode }) {
  return <h2 className="mb-5">{children}</h2>;
}
