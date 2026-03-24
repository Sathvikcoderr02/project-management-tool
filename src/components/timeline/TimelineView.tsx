import { useMemo } from "react";
import { useShallow } from "zustand/react/shallow";
import { useTaskStore } from "../../store/taskStore";
import type { Task } from "../../types/task";
import { TIMELINE_BAR } from "../../lib/priority";
import { parseIsoDate, todayIso } from "../../lib/dates";

const DAY_WIDTH = 44;

function monthWindow(ref: Date) {
  const y = ref.getFullYear();
  const m = ref.getMonth();
  const start = new Date(y, m, 1);
  const end = new Date(y, m + 1, 0);
  const days = end.getDate();
  return { start, end, days };
}

function dayIndexFromMonthStart(iso: string, monthStart: Date): number {
  const d = parseIsoDate(iso);
  return Math.floor(
    (d.getTime() - monthStart.getTime()) / 86400000
  );
}

function clipRange(
  task: Task,
  monthStart: Date,
  monthEnd: Date,
  daysInMonth: number
): { left: number; width: number } | null {
  const due = parseIsoDate(task.dueDate);
  const rawStart = task.startDate
    ? parseIsoDate(task.startDate)
    : parseIsoDate(task.dueDate);

  const ms = monthStart.getTime();
  const me = monthEnd.getTime() + 86400000 - 1;

  const startMs = Math.max(rawStart.getTime(), ms);
  const endMs = Math.min(due.getTime(), me);
  if (startMs > endMs) return null;

  const startIso = new Date(startMs).toISOString().slice(0, 10);
  const endIso = new Date(endMs).toISOString().slice(0, 10);

  let startIdx = dayIndexFromMonthStart(startIso, monthStart);
  let endIdx = dayIndexFromMonthStart(endIso, monthStart);
  startIdx = Math.max(0, Math.min(daysInMonth - 1, startIdx));
  endIdx = Math.max(0, Math.min(daysInMonth - 1, endIdx));
  if (endIdx < startIdx) return null;

  const span = Math.max(1, endIdx - startIdx + 1);
  return {
    left: startIdx * DAY_WIDTH + 2,
    width: span * DAY_WIDTH - 8,
  };
}

export function TimelineView() {
  const tasks = useTaskStore(useShallow((s) => s.getFilteredTasks()));
  const ref = useMemo(() => new Date(), []);

  const { start: monthStart, end: monthEnd, days } = useMemo(
    () => monthWindow(ref),
    [ref]
  );

  const totalWidth = days * DAY_WIDTH;
  const today = todayIso();
  const todayIdx = dayIndexFromMonthStart(today, monthStart);
  const showToday = todayIdx >= 0 && todayIdx < days;

  const rows = useMemo(() => {
    const list: { task: Task; geom: { left: number; width: number } }[] = [];
    for (const t of tasks) {
      const g = clipRange(t, monthStart, monthEnd, days);
      if (g) list.push({ task: t, geom: g });
    }
    return list;
  }, [tasks, monthStart, monthEnd, days]);

  const monthLabel = monthStart.toLocaleString(undefined, {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="rounded-xl border border-stone-200 bg-white shadow-surface">
      <div className="border-b border-stone-200 px-4 py-3">
        <h3 className="text-sm font-semibold text-slate-800">{monthLabel}</h3>
        <p className="text-xs text-slate-500">
          Priority colours the bar. The vertical line marks today.
        </p>
      </div>

      <div className="flex min-h-[280px] max-w-full">
        <div className="sticky left-0 z-30 w-52 shrink-0 border-r border-stone-200 bg-white">
          <div className="h-10 border-b border-stone-200 bg-stone-50/90" />
          {rows.map(({ task }) => (
            <div
              key={task.id}
              className="flex h-10 items-center border-b border-stone-100 px-3"
            >
              <span className="truncate text-xs font-medium text-slate-800">
                {task.title}
              </span>
            </div>
          ))}
          {rows.length === 0 && (
            <p className="px-3 py-6 text-xs text-slate-500">
              No tasks land in this month with the active filters.
            </p>
          )}
        </div>

        <div className="min-w-0 flex-1 overflow-x-auto">
          <div style={{ width: totalWidth }} className="relative">
            <div className="flex h-10 border-b border-stone-200 bg-stone-50/90">
              {Array.from({ length: days }, (_, i) => (
                <div
                  key={i}
                  style={{ width: DAY_WIDTH }}
                  className="shrink-0 border-r border-stone-100 py-2 text-center text-[10px] font-medium text-slate-500"
                >
                  {i + 1}
                </div>
              ))}
            </div>

            <div className="relative">
              {showToday && (
                <div
                  className="pointer-events-none absolute bottom-0 top-0 z-20 w-px bg-teal-600"
                  style={{ left: todayIdx * DAY_WIDTH + DAY_WIDTH / 2 }}
                  title="Today"
                />
              )}
              {rows.map(({ task, geom }) => (
                <div
                  key={task.id}
                  className="relative h-10 border-b border-stone-50"
                >
                  <div
                    className={`absolute top-2.5 h-5 rounded-md opacity-90 shadow-sm ${TIMELINE_BAR[task.priority]}`}
                    style={{ left: geom.left, width: geom.width }}
                    title={`${task.title} (${task.priority})`}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
