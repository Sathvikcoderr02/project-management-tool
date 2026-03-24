import { useCallback, useMemo, useRef, useState } from "react";
import { useShallow } from "zustand/react/shallow";
import type { Task, TaskStatus } from "../../types/task";
import { useTaskStore } from "../../store/taskStore";
import { getUserById } from "../../data/users";
import { formatDueLabel, isOverdue } from "../../lib/dates";
import { PriorityBadge } from "../ui/Badge";
import { Avatar } from "../ui/Avatar";
import { PresenceOnTask } from "../PresenceOnTask";

const COLUMNS: { status: TaskStatus; label: string }[] = [
  { status: "TODO", label: "To Do" },
  { status: "IN_PROGRESS", label: "In Progress" },
  { status: "IN_REVIEW", label: "In Review" },
  { status: "DONE", label: "Done" },
];

type DragState = {
  taskId: string;
  fromStatus: TaskStatus;
  fromIndex: number;
  width: number;
  height: number;
  offsetX: number;
  offsetY: number;
  pointerId: number;
  x: number;
  y: number;
};

export function KanbanBoard() {
  const tasks = useTaskStore(useShallow((s) => s.getFilteredTasks()));
  const moveTaskKanban = useTaskStore((s) => s.moveTaskKanban);

  const byColumn = useMemo(() => {
    const m: Record<TaskStatus, Task[]> = {
      TODO: [],
      IN_PROGRESS: [],
      IN_REVIEW: [],
      DONE: [],
    };
    for (const t of tasks) {
      m[t.status].push(t);
    }
    return m;
  }, [tasks]);

  const [drag, setDrag] = useState<DragState | null>(null);
  const [over, setOver] = useState<TaskStatus | null>(null);
  const [snapAnim, setSnapAnim] = useState(false);

  const colRefs = useRef<Record<TaskStatus, HTMLDivElement | null>>({
    TODO: null,
    IN_PROGRESS: null,
    IN_REVIEW: null,
    DONE: null,
  });

  const dragRef = useRef<DragState | null>(null);
  dragRef.current = drag;

  const resolveColumn = useCallback((clientX: number, clientY: number) => {
    for (const { status } of COLUMNS) {
      const el = colRefs.current[status];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (
        clientX >= r.left &&
        clientX <= r.right &&
        clientY >= r.top &&
        clientY <= r.bottom
      ) {
        return status;
      }
    }
    return null;
  }, []);

  const computeDropIndex = useCallback((status: TaskStatus, clientY: number) => {
    const root = colRefs.current[status];
    if (!root) return 0;
    const slots = root.querySelectorAll<HTMLElement>("[data-kanban-slot]");
    for (let i = 0; i < slots.length; i++) {
      const r = slots[i].getBoundingClientRect();
      const mid = r.top + r.height / 2;
      if (clientY < mid) return i;
    }
    return slots.length;
  }, []);

  const endDrag = useCallback(() => {
    setDrag(null);
    setOver(null);
    setSnapAnim(false);
  }, []);

  const onPointerMove = useCallback(
    (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d || e.pointerId !== d.pointerId) return;
      const x = e.clientX - d.offsetX;
      const y = e.clientY - d.offsetY;
      setDrag({ ...d, x, y });

      const col = resolveColumn(e.clientX, e.clientY);
      setOver(col);
    },
    [resolveColumn]
  );

  const onPointerUp = useCallback(
    (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d || e.pointerId !== d.pointerId) return;
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("pointercancel", onPointerUp);

      const col = resolveColumn(e.clientX, e.clientY);

      if (col) {
        let idx = computeDropIndex(col, e.clientY);
        if (col === d.fromStatus && idx > d.fromIndex) {
          idx -= 1;
        }
        idx = Math.max(0, idx);
        if (col === d.fromStatus && idx === d.fromIndex) {
          endDrag();
          return;
        }
        moveTaskKanban(d.taskId, d.fromStatus, d.fromIndex, col, idx);
        endDrag();
        return;
      }

      const origin = document.querySelector<HTMLElement>(
        `[data-drag-origin="${d.taskId}"]`
      );
      if (origin) {
        const r = origin.getBoundingClientRect();
        setSnapAnim(true);
        window.requestAnimationFrame(() => {
          setDrag((cur) =>
            cur ? { ...cur, x: r.left, y: r.top } : null
          );
        });
        window.setTimeout(() => endDrag(), 300);
      } else {
        endDrag();
      }
    },
    [computeDropIndex, resolveColumn, moveTaskKanban, onPointerMove, endDrag]
  );

  const startDrag = (
    e: React.PointerEvent,
    task: Task,
    status: TaskStatus,
    index: number
  ) => {
    if (e.button !== 0) return;
    const card = (e.currentTarget as HTMLElement).closest<HTMLElement>(
      "[data-kanban-card]"
    );
    if (!card) return;
    const r = card.getBoundingClientRect();
    e.preventDefault();
    e.stopPropagation();
    const offsetX = e.clientX - r.left;
    const offsetY = e.clientY - r.top;
    const next: DragState = {
      taskId: task.id,
      fromStatus: status,
      fromIndex: index,
      width: r.width,
      height: r.height,
      offsetX,
      offsetY,
      pointerId: e.pointerId,
      x: r.left,
      y: r.top,
    };
    dragRef.current = next;
    setDrag(next);
    setOver(status);
    card.setPointerCapture(e.pointerId);

    document.addEventListener("pointermove", onPointerMove);
    document.addEventListener("pointerup", onPointerUp);
    document.addEventListener("pointercancel", onPointerUp);
  };

  const draggingTask = drag
    ? tasks.find((t) => t.id === drag.taskId) ?? null
    : null;

  return (
    <div className="relative min-h-[480px]">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
        {COLUMNS.map(({ status, label }) => {
          const colTasks = byColumn[status];
          const isOver = over === status && drag !== null;
          return (
            <div
              key={status}
              className="flex min-h-0 flex-col rounded-xl border border-stone-200 bg-stone-50/90 shadow-inner"
            >
              <div className="flex shrink-0 items-center justify-between border-b border-stone-200/90 bg-white/95 px-3 py-2.5">
                <h3 className="text-sm font-semibold text-slate-800">{label}</h3>
                <span className="rounded-full bg-stone-200/90 px-2 py-0.5 text-xs font-medium tabular-nums text-slate-700">
                  {colTasks.length}
                </span>
              </div>
              <div
                ref={(el) => {
                  colRefs.current[status] = el;
                }}
                data-kanban-column
                className={`min-h-[200px] flex-1 space-y-2 overflow-y-auto px-2 py-2 transition-colors ${
                  isOver ? "bg-teal-50/80 ring-1 ring-teal-200/60" : ""
                }`}
              >
                {colTasks.length === 0 && !drag ? (
                  <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-stone-300 bg-white/70 px-3 py-10 text-center">
                    <p className="text-sm font-medium text-slate-600">
                      Nothing here yet
                    </p>
                    <p className="text-xs text-slate-500">
                      Drag a card in from another column
                    </p>
                  </div>
                ) : colTasks.length === 0 && drag ? (
                  <div
                    data-kanban-slot
                    className="min-h-[120px] rounded-lg border border-dashed border-transparent"
                  />
                ) : (
                  colTasks.map((task, index) => {
                    const isDragging =
                      drag?.taskId === task.id && drag.fromStatus === status;
                    if (isDragging) {
                      return (
                        <div
                          key={task.id}
                          data-kanban-slot
                          data-drag-origin={task.id}
                          style={{ height: drag?.height ?? 120 }}
                          className="shrink-0 rounded-xl border-2 border-dashed border-stone-300 bg-white/60"
                          aria-hidden
                        />
                      );
                    }
                    return (
                      <div key={task.id} data-kanban-slot>
                        <KanbanCard
                          task={task}
                          onPointerDown={(ev) => startDrag(ev, task, status, index)}
                        />
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {drag && draggingTask && (
        <div
          className="pointer-events-none fixed z-50 rounded-xl border border-stone-200 bg-white p-3 opacity-95 shadow-drag"
          style={{
            width: drag.width,
            minHeight: drag.height,
            left: drag.x,
            top: drag.y,
            transition: snapAnim
              ? "left 280ms cubic-bezier(0.4, 0, 0.2, 1), top 280ms cubic-bezier(0.4, 0, 0.2, 1), opacity 280ms ease"
              : "none",
          }}
        >
          <KanbanCardInner task={draggingTask} />
        </div>
      )}
    </div>
  );
}

function KanbanCard({
  task,
  onPointerDown,
}: {
  task: Task;
  onPointerDown: (e: React.PointerEvent) => void;
}) {
  return (
    <article
      data-kanban-card
      className="relative cursor-grab touch-none rounded-xl border border-stone-200 bg-white p-3.5 shadow-surface transition-shadow hover:border-stone-300 hover:shadow-md active:cursor-grabbing"
      onPointerDown={onPointerDown}
    >
      <PresenceOnTask taskId={task.id} />
      <KanbanCardInner task={task} />
    </article>
  );
}

function KanbanCardInner({ task }: { task: Task }) {
  const user = getUserById(task.assigneeId);
  const overdue = isOverdue(task.dueDate);
  return (
    <>
      <div className="flex items-start justify-between gap-2 pr-6">
        <p className="line-clamp-2 text-sm font-semibold leading-snug text-slate-900">
          {task.title}
        </p>
        <PriorityBadge priority={task.priority} />
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <Avatar label={user?.name ?? "?"} size="sm" />
        <span
          className={`text-xs font-medium ${
            overdue ? "text-red-600" : "text-slate-600"
          }`}
        >
          {formatDueLabel(task.dueDate)}
        </span>
      </div>
    </>
  );
}
