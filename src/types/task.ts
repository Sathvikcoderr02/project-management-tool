export type TaskStatus = "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";

export type Priority = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

export interface Task {
  id: string;
  title: string;
  assigneeId: string;
  priority: Priority;
  status: TaskStatus;
  /** ISO date yyyy-mm-dd or null */
  startDate: string | null;
  /** ISO date yyyy-mm-dd */
  dueDate: string;
}

export interface User {
  id: string;
  name: string;
}

export interface TaskFilters {
  status: TaskStatus[];
  priority: Priority[];
  assigneeId: string[];
  dueFrom: string | null;
  dueTo: string | null;
}

export type ViewMode = "kanban" | "list" | "timeline";

export type ListSortKey = "title" | "priority" | "dueDate";

export interface ListSortState {
  key: ListSortKey;
  direction: "asc" | "desc";
}
