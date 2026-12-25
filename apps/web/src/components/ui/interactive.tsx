"use client";
import {
  Dialog as D,
  DropdownMenu as M,
  Tabs as T,
  Tooltip as Tip,
} from "radix-ui";
import { X } from "lucide-react";
import type { ReactNode, ReactElement } from "react";
export { toast, Toaster } from "sonner";

type PanelProps = {
  closeLabel?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  title: string;
  trigger: ReactElement;
  children: ReactNode;
};
function Panel({
  title,
  trigger,
  children,
  sheet,
  closeLabel = "Close",
  open,
  onOpenChange,
}: PanelProps & { sheet?: boolean }) {
  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      <D.Trigger asChild>{trigger}</D.Trigger>
      <D.Portal>
        <D.Overlay className="fixed inset-0 bg-[var(--overlay)]" />
        <D.Content className={sheet ? "panel sheet" : "panel modal"}>
          <div className="flex items-center justify-between">
            <D.Title className="text-xl font-bold">{title}</D.Title>
            <D.Close className="btn ghost" aria-label={closeLabel}>
              <X size={18} />
            </D.Close>
          </div>
          <D.Description asChild>
            <div>{children}</div>
          </D.Description>
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
export function Dialog(props: PanelProps) {
  return <Panel {...props} />;
}
export function Sheet(props: PanelProps) {
  return <Panel {...props} sheet />;
}
export function DropdownMenu({
  trigger,
  items,
}: {
  trigger: ReactElement;
  items: { label: string; onSelect: () => void }[];
}) {
  return (
    <M.Root>
      <M.Trigger asChild>{trigger}</M.Trigger>
      <M.Portal>
        <M.Content className="popover" sideOffset={6}>
          {items.map((item) => (
            <M.Item
              className="btn ghost"
              key={item.label}
              onSelect={item.onSelect}
            >
              {item.label}
            </M.Item>
          ))}
        </M.Content>
      </M.Portal>
    </M.Root>
  );
}
export function Tooltip({
  trigger,
  text,
}: {
  trigger: ReactElement;
  text: string;
}) {
  return (
    <Tip.Provider>
      <Tip.Root>
        <Tip.Trigger asChild>{trigger}</Tip.Trigger>
        <Tip.Portal>
          <Tip.Content className="popover" sideOffset={6}>
            {text}
          </Tip.Content>
        </Tip.Portal>
      </Tip.Root>
    </Tip.Provider>
  );
}
export function Tabs({
  label,
  items,
}: {
  label: string;
  items: Record<string, ReactNode>;
}) {
  return (
    <T.Root defaultValue={Object.keys(items)[0]}>
      <T.List aria-label={label} className="row border-b">
        {Object.keys(items).map((key) => (
          <T.Trigger className="tab" key={key} value={key}>
            {key}
          </T.Trigger>
        ))}
      </T.List>
      {Object.entries(items).map(([key, value]) => (
        <T.Content className="pt-5" key={key} value={key}>
          {value}
        </T.Content>
      ))}
    </T.Root>
  );
}
