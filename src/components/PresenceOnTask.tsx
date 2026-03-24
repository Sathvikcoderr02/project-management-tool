import { useMemo } from "react";
import { usePresenceStore } from "../store/presenceStore";
import { Avatar } from "./ui/Avatar";

const MAX = 2;

export function PresenceOnTask({ taskId }: { taskId: string }) {
  const users = usePresenceStore((s) => s.users);
  const onTask = useMemo(
    () => users.filter((u) => u.taskId === taskId),
    [users, taskId]
  );
  if (onTask.length === 0) return null;

  const shown = onTask.slice(0, MAX);
  const extra = onTask.length - shown.length;

  return (
    <div
      className="pointer-events-none absolute -right-1 -top-1 z-10 flex items-center"
      aria-hidden
    >
      <div className="flex -space-x-1.5 transition-all duration-300 ease-out">
        {shown.map((u) => (
          <Avatar
            key={u.id}
            label={u.name}
            size="sm"
            className="h-6 w-6 text-[9px] ring-2 ring-white shadow-sm transition-transform duration-300"
            style={{
              backgroundColor: `${u.color}40`,
              color: u.color,
            }}
          />
        ))}
        {extra > 0 && (
          <span className="flex h-6 min-w-[1.25rem] items-center justify-center rounded-full bg-slate-800 px-1 text-[10px] font-bold text-white ring-2 ring-white">
            +{extra}
          </span>
        )}
      </div>
    </div>
  );
}
