import { create } from "zustand";
import { generateTasks } from "../data/seed";
import type {
  ListSortState,
  Task,
  TaskFilters,
  TaskStatus,
  ViewMode,
} from "../types/task";
import { filterTasks } from "../lib/filterTasks";
import {
  getInitialFiltersFromLocation,
  normalizeTaskFilters,
} from "../lib/urlFilters";
import { priorityRank } from "../lib/priority";
import { parseIsoDate } from "../lib/dates";

const emptyFilters = (): TaskFilters => ({
  status: [],
  priority: [],
  assigneeId: [],
  dueFrom: null,
  dueTo: null,
});

const COLUMN_ORDER: TaskStatus[] = [
  "TODO",
  "IN_PROGRESS",
  "IN_REVIEW",
  "DONE",
];

/** Stable storage: all TODO in order, then IN_PROGRESS, … — enables reliable Kanban reorder. */
export function normalizeTaskOrder(tasks: Task[]): Task[] {
  return COLUMN_ORDER.flatMap((s) => tasks.filter((t) => t.status === s));
}

interface TaskStore {
  tasks: Task[];
  filters: TaskFilters;
  viewMode: ViewMode;
  listSort: ListSortState;
  setViewMode: (v: ViewMode) => void;
  setFilters: (f: TaskFilters) => void;
  clearFilters: () => void;
  setListSort: (s: ListSortState) => void;
  toggleListSort: (key: ListSortState["key"]) => void;
  /** Replace task order within a column and optionally change status */
  moveTaskKanban: (
    taskId: string,
    fromStatus: TaskStatus,
    fromIndex: number,
    toStatus: TaskStatus,
    toIndex: number
  ) => void;
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;
  getFilteredTasks: () => Task[];
  getSortedListTasks: () => Task[];
}

function sortListTasks(tasks: Task[], sort: ListSortState): Task[] {
  const copy = [...tasks];
  const dir = sort.direction === "asc" ? 1 : -1;
  copy.sort((a, b) => {
    if (sort.key === "title") {
      const c = a.title.localeCompare(b.title);
      return c * dir;
    }
    if (sort.key === "priority") {
      const c = priorityRank(a.priority) - priorityRank(b.priority);
      if (c !== 0) return c * dir;
      return a.title.localeCompare(b.title);
    }
    const ta = parseIsoDate(a.dueDate).getTime();
    const tb = parseIsoDate(b.dueDate).getTime();
    const c = ta - tb;
    if (c !== 0) return c * dir;
    return a.title.localeCompare(b.title);
  });
  return copy;
}

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: normalizeTaskOrder(generateTasks(520)),
  filters: getInitialFiltersFromLocation(),
  viewMode: "kanban",
  listSort: { key: "dueDate", direction: "asc" },

  setViewMode: (viewMode) => set({ viewMode }),

  setFilters: (filters) => set({ filters: normalizeTaskFilters(filters) }),

  clearFilters: () => set({ filters: normalizeTaskFilters(emptyFilters()) }),

  setListSort: (listSort) => set({ listSort }),

  toggleListSort: (key) => {
    const cur = get().listSort;
    if (cur.key !== key) {
      const direction: ListSortState["direction"] =
        key === "title" ? "asc" : key === "priority" ? "asc" : "asc";
      set({ listSort: { key, direction } });
      return;
    }
    set({
      listSort: {
        key,
        direction: cur.direction === "asc" ? "desc" : "asc",
      },
    });
  },

  moveTaskKanban: (taskId, fromStatus, fromIndex, toStatus, toIndex) => {
    set((state) => {
      const cols: Record<TaskStatus, Task[]> = {
        TODO: [],
        IN_PROGRESS: [],
        IN_REVIEW: [],
        DONE: [],
      };
      for (const t of state.tasks) {
        cols[t.status].push(t);
      }

      const moving = cols[fromStatus][fromIndex];
      if (!moving || moving.id !== taskId) return state;

      cols[fromStatus].splice(fromIndex, 1);
      const updated: Task = { ...moving, status: toStatus };
      const len = cols[toStatus].length;
      const insertAt = Math.max(0, Math.min(toIndex, len));
      cols[toStatus].splice(insertAt, 0, updated);

      const next = normalizeTaskOrder(
        COLUMN_ORDER.flatMap((s) => cols[s])
      );
      return { tasks: next };
    });
  },

  updateTaskStatus: (taskId, status) => {
    set((state) => {
      const task = state.tasks.find((t) => t.id === taskId);
      if (!task || task.status === status) return state;
      const rest = state.tasks.filter((t) => t.id !== taskId);
      const cols: Record<TaskStatus, Task[]> = {
        TODO: [],
        IN_PROGRESS: [],
        IN_REVIEW: [],
        DONE: [],
      };
      for (const t of rest) {
        cols[t.status].push(t);
      }
      cols[status].push({ ...task, status });
      const next = COLUMN_ORDER.flatMap((s) => cols[s]);
      return { tasks: next };
    });
  },

  getFilteredTasks: () => filterTasks(get().tasks, get().filters),

  getSortedListTasks: () => {
    const filtered = get().getFilteredTasks();
    return sortListTasks(filtered, get().listSort);
  },
}));
