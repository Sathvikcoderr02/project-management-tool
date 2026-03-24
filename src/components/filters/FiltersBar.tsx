import type { Priority, TaskFilters, TaskStatus } from "../../types/task";
import { USERS } from "../../data/users";
import { hasActiveFilters } from "../../lib/filterTasks";
import { PRIORITY_LABEL } from "../../lib/priority";

const STATUSES: { value: TaskStatus; label: string }[] = [
  { value: "TODO", label: "To Do" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "IN_REVIEW", label: "In Review" },
  { value: "DONE", label: "Done" },
];

const PRIORITIES: Priority[] = ["CRITICAL", "HIGH", "MEDIUM", "LOW"];

function toggleMember<T extends string>(arr: T[], v: T): T[] {
  return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
}

export function FiltersBar({
  filters,
  onChange,
}: {
  filters: TaskFilters;
  onChange: (next: TaskFilters) => void;
}) {
  const active = hasActiveFilters(filters);

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-stone-200 bg-stone-50/50 p-4 shadow-surface">
      <div className="flex flex-wrap items-end gap-4">
        <fieldset className="min-w-[200px] flex-1">
          <legend className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Status
          </legend>
          <div className="flex flex-wrap gap-2">
            {STATUSES.map(({ value, label }) => (
              <label
                key={value}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                  filters.status.includes(value)
                    ? "border-teal-600/80 bg-teal-50 text-teal-950"
                    : "border-stone-200 bg-white text-slate-700 hover:border-stone-300"
                }`}
              >
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={filters.status.includes(value)}
                  onChange={() =>
                    onChange({
                      ...filters,
                      status: toggleMember(filters.status, value),
                    })
                  }
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="min-w-[200px] flex-1">
          <legend className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Priority
          </legend>
          <div className="flex flex-wrap gap-2">
            {PRIORITIES.map((p) => (
              <label
                key={p}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                  filters.priority.includes(p)
                    ? "border-teal-600/80 bg-teal-50 text-teal-950"
                    : "border-stone-200 bg-white text-slate-700 hover:border-stone-300"
                }`}
              >
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={filters.priority.includes(p)}
                  onChange={() =>
                    onChange({
                      ...filters,
                      priority: toggleMember(filters.priority, p),
                    })
                  }
                />
                {PRIORITY_LABEL[p]}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="min-w-[200px] flex-1">
          <legend className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Assignee
          </legend>
          <div className="flex flex-wrap gap-2">
            {USERS.map((u) => (
              <label
                key={u.id}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                  filters.assigneeId.includes(u.id)
                    ? "border-teal-600/80 bg-teal-50 text-teal-950"
                    : "border-stone-200 bg-white text-slate-700 hover:border-stone-300"
                }`}
              >
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={filters.assigneeId.includes(u.id)}
                  onChange={() =>
                    onChange({
                      ...filters,
                      assigneeId: toggleMember(filters.assigneeId, u.id),
                    })
                  }
                />
                {u.name.split(" ")[0]}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="min-w-[220px]">
          <legend className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Due between
          </legend>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              value={filters.dueFrom ?? ""}
              onChange={(e) =>
                onChange({
                  ...filters,
                  dueFrom: e.target.value || null,
                })
              }
              className="rounded-md border border-stone-200 bg-white px-2 py-1.5 text-xs text-slate-800 shadow-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500/40"
            />
            <span className="text-xs text-slate-400">→</span>
            <input
              type="date"
              value={filters.dueTo ?? ""}
              onChange={(e) =>
                onChange({
                  ...filters,
                  dueTo: e.target.value || null,
                })
              }
              className="rounded-md border border-stone-200 bg-white px-2 py-1.5 text-xs text-slate-800 shadow-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500/40"
            />
          </div>
        </fieldset>
      </div>

      {active && (
        <div className="flex justify-end border-t border-stone-200/80 pt-3">
          <button
            type="button"
            onClick={() =>
              onChange({
                status: [],
                priority: [],
                assigneeId: [],
                dueFrom: null,
                dueTo: null,
              })
            }
            className="text-sm font-semibold text-teal-800 underline decoration-teal-600/30 underline-offset-2 hover:text-teal-950 hover:decoration-teal-700/50"
          >
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
}
