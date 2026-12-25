import type { ComponentProps, ReactNode } from "react";
type Children = { children: ReactNode };
export function Button({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ComponentProps<"button"> & {
  variant?: "primary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}) {
  return (
    <button
      type="button"
      className={["btn", variant, size, className].join(" ")}
      {...props}
    />
  );
}
export function Input(props: ComponentProps<"input">) {
  return <input className="field" {...props} />;
}
export function Textarea(props: ComponentProps<"textarea">) {
  return <textarea className="field" {...props} />;
}
export function Select(props: ComponentProps<"select">) {
  return <select className="field" {...props} />;
}
export function Label(props: ComponentProps<"label">) {
  return (
    <label
      className="flex min-h-11 items-center gap-2 text-sm font-medium"
      {...props}
    />
  );
}
export function Checkbox(props: ComponentProps<"input">) {
  return <input {...props} type="checkbox" className="size-5" />;
}
export function Switch(props: ComponentProps<"input">) {
  return <input {...props} type="checkbox" role="switch" className="toggle" />;
}
export function RadioGroup({
  name,
  label,
  options,
}: {
  name: string;
  label: string;
  options: string[];
}) {
  return (
    <fieldset>
      <legend className="text-sm font-medium">{label}</legend>
      <div className="row">
        {options.map((option) => (
          <Label key={option}>
            <input type="radio" name={name} value={option} />
            {option}
          </Label>
        ))}
      </div>
    </fieldset>
  );
}
export function Card({ children }: Children) {
  return <div className="card">{children}</div>;
}
export function Badge({
  tone,
  children,
}: Children & { tone: "success" | "warning" | "destructive" }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm font-medium">
      <span
        className="size-2 rounded-full"
        style={{ background: "var(--" + tone + ")" }}
      />
      {children}
    </span>
  );
}
export function Alert({ children }: Children) {
  return (
    <div
      role="alert"
      className="rounded-lg border-l-4 border-l-[var(--destructive)] bg-[var(--background)] p-4"
    >
      {children}
    </div>
  );
}
export function Table(props: ComponentProps<"table">) {
  return (
    <div className="overflow-auto">
      <table className="w-full text-left text-sm" {...props} />
    </div>
  );
}
export function Progress({ label, value }: { label: string; value: number }) {
  return (
    <progress aria-label={label} className="w-full" value={value} max={100} />
  );
}
export function Skeleton() {
  return (
    <div
      aria-hidden
      className="h-4 rounded bg-[var(--border)] motion-safe:animate-pulse"
    />
  );
}
export function Separator() {
  return <hr />;
}
