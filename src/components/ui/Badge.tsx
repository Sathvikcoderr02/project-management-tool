import type { Priority } from "../../types/task";
import { PRIORITY_BADGE, PRIORITY_LABEL } from "../../lib/priority";

export function PriorityBadge({ priority }: { priority: Priority }) {
  const b = PRIORITY_BADGE[priority];
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ring-1 ${b.bg} ${b.text} ${b.ring}`}
    >
      {PRIORITY_LABEL[priority]}
    </span>
  );
}
