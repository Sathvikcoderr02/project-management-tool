import { useEffect, useMemo, useRef } from "react";
import { useTaskStore } from "../store/taskStore";
import { usePresenceStore } from "../store/presenceStore";
import { filterTasks } from "../lib/filterTasks";
import type { Task } from "../types/task";

const PALETTE = [
  { name: "Ayesha Begum", color: "#0f766e" },
  { name: "Ravi Shankar", color: "#0e7490" },
  { name: "Farhan Khan", color: "#b45309" },
  { name: "Lakshmi Devi", color: "#0369a1" },
];

export function useCollaborationSimulation() {
  const taskCount = useTaskStore((s) => s.tasks.length);
  const filters = useTaskStore((s) => s.filters);
  const filterKey = useMemo(() => JSON.stringify(filters), [filters]);
  const setUsers = usePresenceStore((s) => s.setUsers);
  const booted = useRef(false);

  useEffect(() => {
    const { tasks, filters: f } = useTaskStore.getState();
    const pool = filterTasks(tasks, f);
    if (pool.length === 0) {
      setUsers([]);
      booted.current = false;
      return;
    }

    const getPool = () =>
      filterTasks(useTaskStore.getState().tasks, useTaskStore.getState().filters);

    const pickFrom = (list: Task[]) =>
      list[Math.floor(Math.random() * list.length)].id;

    if (!booted.current) {
      booted.current = true;
      const initialPool = getPool();
      setUsers(
        PALETTE.map((person, i) => ({
          id: `sim-${i}`,
          name: person.name,
          color: person.color,
          taskId: pickFrom(initialPool),
          mode: Math.random() > 0.5 ? "view" : "edit",
        }))
      );
    }

    const tick = () => {
      const p = getPool();
      if (p.length === 0) return;
      const prev = usePresenceStore.getState().users;
      if (prev.length === 0) return;
      const poolIds = new Set(p.map((t) => t.id));
      setUsers(
        prev.map((u) => {
          let taskId = u.taskId;
          if (!poolIds.has(taskId)) taskId = pickFrom(p);
          if (Math.random() < 0.55) {
            return {
              ...u,
              taskId: pickFrom(p),
              mode: Math.random() > 0.5 ? "view" : "edit",
            };
          }
          return { ...u, taskId };
        })
      );
    };

    const id = window.setInterval(tick, 2800 + Math.random() * 1200);
    return () => window.clearInterval(id);
  }, [taskCount, filterKey, setUsers]);
}
