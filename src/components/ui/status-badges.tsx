import { Badge, type Tone } from "./badge";
import { DynamicIcon } from "./icon";
import {
  CATEGORY_ICON,
  CATEGORY_LABEL,
  INTERNAL_STATUS_LABEL,
  INTERNAL_STATUS_TONE,
  PRIORITY_LABEL,
  PRIORITY_TONE,
  PUBLIC_STATUS_LABEL,
} from "@/lib/domain/constants";
import type {
  InternalStatus,
  Priority,
  PublicStatus,
  WorkOrderCategory,
} from "@/lib/domain/types";

export function StatusBadge({ status }: { status: InternalStatus }) {
  return (
    <Badge tone={INTERNAL_STATUS_TONE[status]} dot>
      {INTERNAL_STATUS_LABEL[status]}
    </Badge>
  );
}

const PUBLIC_TONE: Record<PublicStatus, Tone> = {
  received: "info",
  reviewing: "info",
  scheduled: "brand",
  in_progress: "warning",
  completed: "success",
  cancelled: "danger",
};

export function PublicStatusBadge({ status }: { status: PublicStatus }) {
  return (
    <Badge tone={PUBLIC_TONE[status]} dot>
      {PUBLIC_STATUS_LABEL[status]}
    </Badge>
  );
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <Badge tone={PRIORITY_TONE[priority]} dot={priority === "emergency"}>
      {PRIORITY_LABEL[priority]}
    </Badge>
  );
}

export function CategoryChip({ category }: { category: WorkOrderCategory }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-foreground">
      <DynamicIcon
        name={CATEGORY_ICON[category]}
        className="h-4 w-4 text-muted"
        strokeWidth={1.75}
      />
      {CATEGORY_LABEL[category]}
    </span>
  );
}
