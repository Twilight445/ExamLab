import { Inbox, TriangleAlert } from "lucide-react";
import { Card, Alert, Skeleton } from "../ui/base";
export function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <p className="caption">{label}</p>
      <strong className="text-3xl">{value}</strong>
    </Card>
  );
}
export function EmptyState({ message }: { message: string }) {
  return (
    <div className="grid justify-items-center gap-3 py-4 text-center">
      <Inbox aria-hidden />
      {message}
    </div>
  );
}
export function ErrorState({ message }: { message: string }) {
  return (
    <Alert>
      <div className="row">
        <TriangleAlert aria-hidden />
        Error
      </div>
      {message}
    </Alert>
  );
}
export function LoadingState() {
  return (
    <div role="status" className="space-y-3">
      Loading…
      <Skeleton />
      <Skeleton />
    </div>
  );
}
