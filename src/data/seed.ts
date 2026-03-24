import type { Priority, Task, TaskStatus } from "../types/task";
import { USERS } from "./users";

const STATUSES: TaskStatus[] = ["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"];
const PRIORITIES: Priority[] = ["CRITICAL", "HIGH", "MEDIUM", "LOW"];

const TITLE_PREFIXES = [
  "Ship",
  "Design",
  "Audit",
  "Refactor",
  "Document",
  "Migrate",
  "Integrate",
  "Test",
  "Optimize",
  "Plan",
  "Review",
  "Fix",
  "Research",
  "Prototype",
  "Roll out",
];

const TITLE_SUBJECTS = [
  "checkout flow",
  "auth service",
  "API gateway",
  "reporting dashboard",
  "data pipeline",
  "mobile shell",
  "billing module",
  "search index",
  "notification hub",
  "analytics export",
  "onboarding tour",
  "cache layer",
  "CI pipeline",
  "access policies",
  "error tracking",
];

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function addDays(iso: string, days: number): string {
  const d = new Date(iso + "T12:00:00");
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function monthBounds(reference: Date) {
  const y = reference.getFullYear();
  const m = reference.getMonth();
  const start = new Date(y, m, 1);
  const end = new Date(y, m + 1, 0);
  return {
    startIso: start.toISOString().slice(0, 10),
    endIso: end.toISOString().slice(0, 10),
  };
}

/**
 * Generates at least `count` tasks with varied statuses, priorities, dates (including overdue and missing start).
 */
export function generateTasks(count = 520, seed = 42): Task[] {
  const rand = mulberry32(seed);
  const today = new Date();
  const { startIso: monthStart, endIso: monthEnd } = monthBounds(today);
  const tasks: Task[] = [];

  for (let i = 0; i < count; i++) {
    const p1 = TITLE_PREFIXES[Math.floor(rand() * TITLE_PREFIXES.length)];
    const s1 = TITLE_SUBJECTS[Math.floor(rand() * TITLE_SUBJECTS.length)];
    const title = `${p1} ${s1} #${i + 1}`;

    const assigneeId = USERS[Math.floor(rand() * USERS.length)].id;
    const status = STATUSES[Math.floor(rand() * STATUSES.length)];
    const priority = PRIORITIES[Math.floor(rand() * PRIORITIES.length)];

    // Spread due dates: some in past (overdue), some this month, some future
    const bucket = rand();
    let dueDate: string;
    if (bucket < 0.12) {
      dueDate = addDays(
        today.toISOString().slice(0, 10),
        -Math.floor(3 + rand() * 40)
      );
    } else if (bucket < 0.55) {
      const offset = Math.floor(rand() * 35) - 10;
      dueDate = addDays(today.toISOString().slice(0, 10), offset);
    } else {
      dueDate = addDays(monthEnd, Math.floor(rand() * 45) + 1);
    }

    let startDate: string | null;
    const missingStart = rand() < 0.18;
    if (missingStart) {
      startDate = null;
    } else {
      const span = 2 + Math.floor(rand() * 12);
      const due = new Date(dueDate + "T12:00:00");
      const start = new Date(due);
      start.setDate(start.getDate() - span);
      startDate = start.toISOString().slice(0, 10);
      // Keep start within or before current month window sometimes
      if (rand() < 0.3 && startDate < monthStart) {
        startDate = monthStart;
      }
    }

    tasks.push({
      id: `t-${i + 1}`,
      title,
      assigneeId,
      priority,
      status,
      startDate,
      dueDate,
    });
  }

  return tasks;
}
