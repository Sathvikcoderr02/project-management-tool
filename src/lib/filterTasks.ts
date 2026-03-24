import type { Task, TaskFilters } from "../types/task";

export function taskMatchesFilters(task: Task, f: TaskFilters): boolean {
  if (f.status.length && !f.status.includes(task.status)) return false;
  if (f.priority.length && !f.priority.includes(task.priority)) return false;
  if (f.assigneeId.length && !f.assigneeId.includes(task.assigneeId))
    return false;
  if (f.dueFrom && task.dueDate < f.dueFrom) return false;
  if (f.dueTo && task.dueDate > f.dueTo) return false;
  return true;
}

export function filterTasks(tasks: Task[], f: TaskFilters): Task[] {
  return tasks.filter((t) => taskMatchesFilters(t, f));
}

export function hasActiveFilters(f: TaskFilters): boolean {
  return (
    f.status.length > 0 ||
    f.priority.length > 0 ||
    f.assigneeId.length > 0 ||
    f.dueFrom !== null ||
    f.dueTo !== null
  );
}
