import { Badge } from "@/components/ui/badge";
import type { ExecutionStatus } from "@/generated/prisma/enums";
import { cn } from "@/lib/utils";

const labels: Record<ExecutionStatus, string> = {
  INITIAL: "Pending",
  RUNNING: "Running",
  SUCCESS: "Success",
  FAILED: "Failed",
};

export function ExecutionStatusBadge({ status }: { status: ExecutionStatus }) {
  return (
    <Badge
      variant="secondary"
      className={cn(
        status === "SUCCESS" &&
          "bg-execution-success text-execution-success-foreground",
        status === "FAILED" &&
          "bg-execution-error text-execution-error-foreground",
      )}
    >
      {labels[status]}
    </Badge>
  );
}
