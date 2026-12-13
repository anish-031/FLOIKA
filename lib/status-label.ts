export function statusLabel(status: string) {
  if (status === "approved_gtd" || status === "approved") return "Approved for GTD";
  if (status === "approved_fcfs") return "Approved for FCFS";
  if (status === "rejected") return "Rejected";
  if (status === "pending" || status === "submitted") return "Pending";
  return "In progress";
}
