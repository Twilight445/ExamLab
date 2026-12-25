"use client";
import { useTheme } from "next-themes";
import { Sun, Moon, Monitor } from "lucide-react";
import { useSyncExternalStore } from "react";
const subscribe = () => () => {};
export function ThemeToggle({
  labels,
}: { labels?: Record<"theme" | "light" | "dark" | "system", string> } = {}) {
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const { theme, setTheme } = useTheme();
  return (
    <div role="group" aria-label={labels?.theme ?? "Theme"} className="themes">
      {(
        [
          ["light", Sun],
          ["dark", Moon],
          ["system", Monitor],
        ] as const
      ).map(([key, Icon]) => (
        <button
          key={key}
          aria-label={labels?.[key] ?? key + " theme"}
          title={labels?.[key] ?? key + " theme"}
          aria-pressed={mounted && theme === key}
          onClick={() => setTheme(key)}
        >
          <Icon size={18} />
        </button>
      ))}
    </div>
  );
}
