import type { Priority } from "../types/task";

const ORDER: Record<Priority, number> = {
  CRITICAL: 0,
  HIGH: 1,
  MEDIUM: 2,
  LOW: 3,
};

export function priorityRank(p: Priority): number {
  return ORDER[p];
}

export const PRIORITY_LABEL: Record<Priority, string> = {
  CRITICAL: "Critical",
  HIGH: "High",
  MEDIUM: "Medium",
  LOW: "Low",
};

export const PRIORITY_BADGE: Record<
  Priority,
  { bg: string; text: string; ring: string }
> = {
  CRITICAL: {
    bg: "bg-rose-100",
    text: "text-rose-800",
    ring: "ring-rose-200",
  },
  HIGH: { bg: "bg-amber-100", text: "text-amber-900", ring: "ring-amber-200" },
  MEDIUM: {
    bg: "bg-sky-100",
    text: "text-sky-900",
    ring: "ring-sky-200",
  },
  LOW: {
    bg: "bg-slate-200",
    text: "text-slate-800",
    ring: "ring-slate-300",
  },
};

export const TIMELINE_BAR: Record<Priority, string> = {
  CRITICAL: "bg-rose-500",
  HIGH: "bg-amber-500",
  MEDIUM: "bg-sky-500",
  LOW: "bg-slate-400",
};
