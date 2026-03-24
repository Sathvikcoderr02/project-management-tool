const MS_DAY = 86400000;

export function parseIsoDate(iso: string): Date {
  return new Date(iso + "T12:00:00");
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function daysBetween(isoA: string, isoB: string): number {
  const a = parseIsoDate(isoA).getTime();
  const b = parseIsoDate(isoB).getTime();
  return Math.round((b - a) / MS_DAY);
}

/**
 * "Due Today"; overdue &gt;7 days → "X days overdue"; else short or full date.
 */
export function formatDueLabel(dueDate: string): string {
  const today = todayIso();
  if (dueDate === today) return "Due Today";

  const daysLate = daysBetween(dueDate, today);
  if (daysLate > 0) {
    if (daysLate > 7) return `${daysLate} days overdue`;
    return new Date(dueDate + "T12:00:00").toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });
  }

  return new Date(dueDate + "T12:00:00").toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function isOverdue(dueDate: string): boolean {
  return dueDate < todayIso();
}
