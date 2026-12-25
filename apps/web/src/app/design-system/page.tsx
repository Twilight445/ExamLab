import { notFound } from "next/navigation";
import {
  PageContainer,
  PageHeader,
  SectionHeader,
} from "@/components/layout/page";
import {
  Card,
  Label,
  Input,
  Select,
  Textarea,
  Switch,
  Checkbox,
  RadioGroup,
  Badge,
  Table,
  Progress,
  Separator,
} from "@/components/ui/base";
import {
  LoadingState,
  EmptyState,
  ErrorState,
  StatCard,
} from "@/components/shared/states";
import { messages } from "@/config/site";
import Actions from "./actions";

export default function Preview() {
  if (process.env.NODE_ENV !== "development") notFound();
  return (
    <PageContainer>
      <PageHeader
        title="Design system"
        description="Development preview · All examples and values are illustrative."
      />
      <Card>
        <SectionHeader>Color tokens</SectionHeader>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-10">
          {[
            "primary",
            "background",
            "surface",
            "foreground",
            "muted",
            "border",
            "success",
            "warning",
            "destructive",
            "ring",
          ].map((token) => (
            <div key={token}>
              <div
                className="mb-2 h-16 rounded-lg border"
                style={{ background: "var(--" + token + ")" }}
              />
              <span className="caption">{token}</span>
            </div>
          ))}
        </div>
      </Card>
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <SectionHeader>Typography</SectionHeader>
          {Object.entries(messages).map(([locale, message]) => (
            <div key={locale} className="mb-4">
              <p className="caption">{locale}</p>
              <p className="text-xl font-semibold" lang={locale}>
                {message.welcome}
              </p>
            </div>
          ))}
          <Separator />
          <p className="mt-5">Body text for instructions and descriptions.</p>
          <p className="caption">Caption · Additional context</p>
        </Card>
        <Card>
          <SectionHeader>Actions & overlays</SectionHeader>
          <Actions />
        </Card>
        <Card>
          <SectionHeader>Form controls</SectionHeader>
          <Label htmlFor="name">Display name</Label>
          <Input id="name" placeholder="Enter a name" />
          <Label htmlFor="language">Language sample</Label>
          <Select id="language">
            <option>English</option>
            <option lang="or-IN">ଓଡ଼ିଆ</option>
          </Select>
          <Label htmlFor="notes">Notes</Label>
          <Textarea id="notes" />
          <div className="row">
            <Label>
              <Checkbox />
              Remember choice
            </Label>
            <Label>
              <Switch />
              Show hints
            </Label>
          </div>
          <RadioGroup
            name="density"
            label="Density"
            options={["Compact", "Comfortable"]}
          />
        </Card>
        <Card>
          <SectionHeader>Status & progress</SectionHeader>
          <Table>
            <thead>
              <tr>
                <th>Sample</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {(["success", "warning", "destructive"] as const).map(
                (tone, i) => (
                  <tr key={tone}>
                    <td>Item {i + 1}</td>
                    <td>
                      <Badge tone={tone}>
                        {["Complete", "Pending", "Failed"][i]}
                      </Badge>
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </Table>
          <p className="mt-6">Progress · 60%</p>
          <Progress value={60} label="Sample progress" />
          <div className="mt-4">
            <StatCard label="Sample total" value="120" />
          </div>
        </Card>
      </div>
      <section>
        <SectionHeader>Interface states</SectionHeader>
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <LoadingState />
          </Card>
          <Card>
            <EmptyState message="No items yet" />
          </Card>
          <Card>
            <ErrorState message="Unable to load items." />
          </Card>
        </div>
      </section>
    </PageContainer>
  );
}
