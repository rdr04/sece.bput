import type { MockAppointment } from "./model";

export function StatusBadge({ status }: { status: MockAppointment["status"] }) {
  return <span className={`wp-status wp-status-${status}`}>{status.replaceAll("-", " ")}</span>;
}
