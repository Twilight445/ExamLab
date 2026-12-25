"use client";
import { Button } from "@/components/ui/base";
import {
  Dialog,
  Sheet,
  Tooltip,
  DropdownMenu,
  Tabs,
  toast,
  Toaster,
} from "@/components/ui/interactive";
import { useTheme } from "next-themes";
export default function Actions() {
  const { resolvedTheme } = useTheme();
  return (
    <>
      <Toaster theme={resolvedTheme === "dark" ? "dark" : "light"} />
      <Tabs
        label="Action samples"
        items={{
          Buttons: (
            <div className="row">
              <Button size="lg" onClick={() => toast.success("Sample saved")}>
                Show toast
              </Button>
              <Button variant="outline" onClick={() => toast("Sample reset")}>
                Reset
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toast("Preview only")}
              >
                Details
              </Button>
              <Button variant="danger" onClick={() => toast("Sample removed")}>
                Remove
              </Button>
              <Button disabled>Disabled</Button>
            </div>
          ),
          Overlays: (
            <div className="row">
              <Dialog
                title="Sample dialog"
                trigger={<Button>Open dialog</Button>}
              >
                Press Escape to return to the preview.
              </Dialog>
              <Sheet
                title="Sample sheet"
                trigger={<Button variant="outline">Open sheet</Button>}
              >
                Additional sample details.
              </Sheet>
              <DropdownMenu
                trigger={<Button variant="outline">Menu</Button>}
                items={[
                  {
                    label: "Show notification",
                    onSelect: () => toast("Menu selection"),
                  },
                ]}
              />
              <Tooltip
                trigger={
                  <Button variant="ghost" onClick={() => toast("Example help")}>
                    Help
                  </Button>
                }
                text="Example help"
              />
            </div>
          ),
        }}
      />
    </>
  );
}
