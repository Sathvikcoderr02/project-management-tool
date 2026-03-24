import { useCallback, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useTaskStore } from "../store/taskStore";
import {
  filtersEqual,
  normalizeTaskFilters,
  parseFiltersFromSearch,
  serializeFiltersToParams,
} from "../lib/urlFilters";

/**
 * Single sync path: URL → store (effect). User changes call `applyFilters`,
 * which only updates the URL; the effect then hydrates the store. Avoids
 * setFilters + setSearchParams fighting and prevents maximum update depth loops.
 */
export function useUrlFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchString = searchParams.toString();
  const filters = useTaskStore((s) => s.filters);
  const setFilters = useTaskStore((s) => s.setFilters);

  useEffect(() => {
    const parsed = parseFiltersFromSearch(
      new URLSearchParams(searchString)
    );
    if (!filtersEqual(parsed, useTaskStore.getState().filters)) {
      setFilters(parsed);
    }
  }, [searchString, setFilters]);

  const applyFilters = useCallback(
    (next: typeof filters) => {
      const normalized = normalizeTaskFilters(next);
      setSearchParams(serializeFiltersToParams(normalized), { replace: true });
    },
    [setSearchParams]
  );

  return { applyFilters, filters };
}
