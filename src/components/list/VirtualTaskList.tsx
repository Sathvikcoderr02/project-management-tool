import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useShallow } from "zustand/react/shallow";
import type { TaskStatus } from "../../types/task";
import { getUserById } from "../../data/users";
import { formatDueLabel, isOverdue } from "../../lib/dates";
import { PriorityBadge } from "../ui/Badge";
import { Avatar } from "../ui/Avatar";
import { PresenceOnTask } from "../PresenceOnTask";
import { useTaskStore } from "../../store/taskStore";

const ROW_HEIGHT = 52;
const BUFFER = 5;

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: "TODO", label: "To Do" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "IN_REVIEW", label: "In Review" },
  { value: "DONE", label: "Done" },
];

export function VirtualTaskList({
  onClearFilters,
}: {
  onClearFilters: () => void;
}) {
  const filters = useTaskStore((s) => s.filters);
  const rows = useTaskStore(useShallow((s) => s.getSortedListTasks()));
  const listSort = useTaskStore((s) => s.listSort);
  const toggleListSort = useTaskStore((s) => s.toggleListSort);
  const updateTaskStatus = useTaskStore((s) => s.updateTaskStatus);

  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportH, setViewportH] = useState(560);

  const total = rows.length;
  const totalHeight = total * ROW_HEIGHT;

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setViewportH(el.clientHeight);
    });
    ro.observe(el);
    setViewportH(el.clientHeight);
    return () => ro.disconnect();
  }, [total]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = 0;
  }, [filters]);

  const onScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  const range = useMemo(() => {
    if (total === 0) {
      return { start: 0, end: -1, padTop: 0, padBottom: 0 };
    }
    const first = Math.floor(scrollTop / ROW_HEIGHT);
    const visible = Math.ceil(viewportH / ROW_HEIGHT) + 1;
    const start = Math.max(0, first - BUFFER);
    const end = Math.min(total - 1, first + visible + BUFFER);
    const padTop = start * ROW_HEIGHT;
    const visibleRows = end - start + 1;
    const padBottom = Math.max(0, totalHeight - padTop - visibleRows * ROW_HEIGHT);
    return { start, end, padTop, padBottom };
  }, [scrollTop, viewportH, total, totalHeight]);

  if (total === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-stone-300 bg-white/90 px-6 py-16 text-center shadow-surface">
        <p className="text-base font-semibold text-slate-800">
          No tasks match your filters
        </p>
        <p className="max-w-md text-sm text-slate-600">
          Try widening the criteria or clear filters to see everything again.
        </p>
        <button
          type="button"
          onClick={onClearFilters}
          className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
        >
          Clear filters
        </button>
      </div>
    );
  }

  const { start, end, padTop, padBottom } = range;

  return (
    <div className="flex max-h-[min(70vh,720px)] flex-col overflow-hidden rounded-xl border border-stone-200 bg-white shadow-surface">
      <div className="flex shrink-0 border-b border-stone-200 bg-stone-50/90 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-600">
        <SortHeader
          className="w-[36%] min-w-[180px] pl-4"
          label="Title"
          active={listSort.key === "title"}
          dir={listSort.key === "title" ? listSort.direction : undefined}
          onClick={() => toggleListSort("title")}
        />
        <div className="w-[14%] min-w-[100px] px-2 py-3">Assignee</div>
        <SortHeader
          className="w-[14%] min-w-[100px]"
          label="Priority"
          active={listSort.key === "priority"}
          dir={listSort.key === "priority" ? listSort.direction : undefined}
          onClick={() => toggleListSort("priority")}
        />
        <div className="w-[14%] min-w-[100px] px-2 py-3">Status</div>
        <SortHeader
          className="w-[22%] min-w-[120px]"
          label="Due"
          active={listSort.key === "dueDate"}
          dir={listSort.key === "dueDate" ? listSort.direction : undefined}
          onClick={() => toggleListSort("dueDate")}
        />
      </div>

      <div
        ref={scrollRef}
        onScroll={onScroll}
        className="min-h-[320px] flex-1 overflow-auto overscroll-contain"
      >
        <div style={{ height: totalHeight }}>
          <div style={{ paddingTop: padTop, paddingBottom: padBottom }}>
            {Array.from({ length: end - start + 1 }, (_, i) => {
              const index = start + i;
              const task = rows[index];
              if (!task) return null;
              return (
                <div
                  key={task.id}
                  style={{ height: ROW_HEIGHT }}
                  className="box-border flex items-stretch border-b border-stone-100 text-sm"
                >
                  <div className="relative w-[36%] min-w-[180px] shrink-0 truncate border-r border-stone-100 pl-4 pr-2">
                    <PresenceOnTask taskId={task.id} />
                    <span className="block truncate pt-[15px] font-medium text-slate-900">
                      {task.title}
                    </span>
                  </div>
                  <div className="flex w-[14%] min-w-[100px] shrink-0 items-center gap-2 border-r border-stone-100 px-2">
                    <Avatar
                      label={getUserById(task.assigneeId)?.name ?? "?"}
                      size="sm"
                    />
                    <span className="truncate text-xs text-slate-600">
                      {getUserById(task.assigneeId)?.name.split(" ")[0]}
                    </span>
                  </div>
                  <div className="flex w-[14%] min-w-[100px] shrink-0 items-center border-r border-stone-100 px-2">
                    <PriorityBadge priority={task.priority} />
                  </div>
                  <div className="flex w-[14%] min-w-[100px] shrink-0 items-center border-r border-stone-100 px-1">
                    <select
                      value={task.status}
                      onChange={(ev) =>
                        updateTaskStatus(task.id, ev.target.value as TaskStatus)
                      }
                      className="w-full rounded-md border border-stone-200 bg-white py-1.5 pl-2 pr-6 text-xs font-medium text-slate-800 shadow-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500/40"
                    >
                      {STATUS_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div
                    className={`flex w-[22%] min-w-[120px] shrink-0 items-center px-3 text-xs font-medium ${
                      isOverdue(task.dueDate)
                        ? "text-red-600"
                        : "text-slate-600"
                    }`}
                  >
                    {formatDueLabel(task.dueDate)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <p className="shrink-0 border-t border-stone-200 bg-stone-50/80 px-4 py-2 text-xs text-slate-500">
        {total} task{total === 1 ? "" : "s"} total — only visible rows are
        mounted
      </p>
    </div>
  );
}

function SortHeader({
  label,
  active,
  dir,
  onClick,
  className,
}: {
  label: string;
  active: boolean;
  dir?: "asc" | "desc";
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-1 px-2 py-3 text-left transition hover:bg-stone-100/90 ${
        active ? "text-teal-900" : ""
      } ${className ?? ""}`}
    >
      {label}
      {active && (
        <span className="text-[10px] font-bold" aria-hidden>
          {dir === "asc" ? "▲" : "▼"}
        </span>
      )}
    </button>
  );
}
