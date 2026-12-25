import { ThemeToggle } from "@/components/shared/theme-toggle";
export const metadata = { robots: { index: false } };
export default function Gallery({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="wrap flex justify-end pt-5">
        <ThemeToggle />
      </div>
      {children}
    </>
  );
}
