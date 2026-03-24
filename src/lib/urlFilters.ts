import type { Priority, TaskFilters, TaskStatus } from "../types/task";

const STATUSES: TaskStatus[] = ["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"];
const PRIORITIES: Priority[] = ["CRITICAL", "HIGH", "MEDIUM", "LOW"];

function isStatus(s: string): s is TaskStatus {
  return STATUSES.includes(s as TaskStatus);
}

function isPriority(s: string): s is Priority {
  return PRIORITIES.includes(s as Priority);
}

function splitComma(raw: string | null): string[] {
  if (!raw || !raw.trim()) return [];
  return raw.split(",").map((x) => x.trim()).filter(Boolean);
}

/** Stable ordering so URL round-trips and store compare do not loop on order alone. */
export function normalizeTaskFilters(f: TaskFilters): TaskFilters {
  return {
    status: [...f.status].sort((a, b) => a.localeCompare(b)),
    priority: [...f.priority].sort((a, b) => a.localeCompare(b)),
    assigneeId: [...f.assigneeId].sort((a, b) => a.localeCompare(b)),
    dueFrom: f.dueFrom,
    dueTo: f.dueTo,
  };
}

export function parseFiltersFromSearch(
  params: URLSearchParams
): TaskFilters {
  const status = splitComma(params.get("status")).filter(isStatus);
  const priority = splitComma(params.get("priority")).filter(isPriority);
  const assigneeId = splitComma(params.get("assignee")).filter((a) =>
    /^u\d+$/.test(a)
  );
  const dueFrom = params.get("dueFrom")?.trim() || null;
  const dueTo = params.get("dueTo")?.trim() || null;
  return normalizeTaskFilters({
    status,
    priority,
    assigneeId,
    dueFrom,
    dueTo,
  });
}

export function getInitialFiltersFromLocation(): TaskFilters {
  if (typeof window === "undefined") {
    return {
      status: [],
      priority: [],
      assigneeId: [],
      dueFrom: null,
      dueTo: null,
    };
  }
  return parseFiltersFromSearch(new URLSearchParams(window.location.search));
}

export function serializeFiltersToParams(
  f: TaskFilters
): Record<string, string> {
  const o: Record<string, string> = {};
  if (f.status.length) o.status = f.status.join(",");
  if (f.priority.length) o.priority = f.priority.join(",");
  if (f.assigneeId.length) o.assignee = f.assigneeId.join(",");
  if (f.dueFrom) o.dueFrom = f.dueFrom;
  if (f.dueTo) o.dueTo = f.dueTo;
  return o;
}

export function filtersEqual(a: TaskFilters, b: TaskFilters): boolean {
  const x = normalizeTaskFilters(a);
  const y = normalizeTaskFilters(b);
  const same = (p: string[], q: string[]) =>
    p.length === q.length && p.every((v, i) => v === q[i]);
  return (
    same(x.status, y.status) &&
    same(x.priority, y.priority) &&
    same(x.assigneeId, y.assigneeId) &&
    x.dueFrom === y.dueFrom &&
    x.dueTo === y.dueTo
  );
}
