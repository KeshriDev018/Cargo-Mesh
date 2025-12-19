import { cn } from "@/lib/utils";

type Status =
  | "pending"
  | "active"
  | "completed"
  | "cancelled"
  | "in-transit"
  | "delivered"
  | "assigned"
  | "picked";

interface StatusBadgeProps {
  // allow arbitrary strings to avoid runtime errors when unknown statuses are passed
  status?: string;
  className?: string;
}

const statusConfig: Record<Status, { label: string; className: string }> = {
  pending: {
    label: "Pending",
    className: "bg-warning/10 text-warning border-warning/20",
  },
  active: {
    label: "Active",
    className: "bg-primary/10 text-primary border-primary/20",
  },
  completed: {
    label: "Completed",
    className: "bg-success/10 text-success border-success/20",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-destructive/10 text-destructive border-destructive/20",
  },
  "in-transit": {
    label: "In Transit",
    className: "bg-primary/10 text-primary border-primary/20",
  },
  delivered: {
    label: "Delivered",
    className: "bg-success/10 text-success border-success/20",
  },
  assigned: {
    label: "Assigned",
    className: "bg-accent/10 text-accent border-accent/20",
  },
  picked: {
    label: "Picked Up",
    className: "bg-primary/10 text-primary border-primary/20",
  },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = (status && (statusConfig as any)[status]) ?? {
    label:
      status && status !== "-"
        ? String(status)
            .replace(/-/g, " ")
            .replace(/(^|\s)\S/g, (s) => s.toUpperCase())
        : "Unknown",
    className: "bg-muted/10 text-muted-foreground border-muted-foreground/20",
  };

  const dotClass =
    status === "pending"
      ? "bg-warning"
      : status === "active"
      ? "bg-primary"
      : status === "completed"
      ? "bg-success"
      : status === "cancelled"
      ? "bg-destructive"
      : status === "in-transit"
      ? "bg-primary animate-pulse"
      : status === "delivered"
      ? "bg-success"
      : status === "assigned"
      ? "bg-accent"
      : status === "picked"
      ? "bg-primary"
      : "bg-muted";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium",
        config.className,
        className
      )}
    >
      <span className={cn("mr-1.5 h-1.5 w-1.5 rounded-full", dotClass)} />
      {config.label}
    </span>
  );
}
