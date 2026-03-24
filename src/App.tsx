import { useUrlFilters } from "./hooks/useUrlFilters";
import { useCollaborationSimulation } from "./hooks/useCollaborationSimulation";
import { useTaskStore } from "./store/taskStore";
import type { TaskFilters, ViewMode } from "./types/task";
import { FiltersBar } from "./components/filters/FiltersBar";
import { CollaborationBar } from "./components/CollaborationBar";
import { KanbanBoard } from "./components/kanban/KanbanBoard";
import { VirtualTaskList } from "./components/list/VirtualTaskList";
import { TimelineView } from "./components/timeline/TimelineView";

const VIEWS: { id: ViewMode; label: string }[] = [
  { id: "kanban", label: "Kanban" },
  { id: "list", label: "List" },
  { id: "timeline", label: "Timeline" },
];

const EMPTY_FILTERS: TaskFilters = {
  status: [],
  priority: [],
  assigneeId: [],
  dueFrom: null,
  dueTo: null,
};

export default function App() {
  const { applyFilters, filters } = useUrlFilters();
  const viewMode = useTaskStore((s) => s.viewMode);
  const setViewMode = useTaskStore((s) => s.setViewMode);

  useCollaborationSimulation();

  return (
    <div className="mx-auto min-h-screen max-w-[1600px] px-4 py-8 md:px-8">
      <div className="rounded-2xl border border-stone-200/80 bg-white/70 p-6 shadow-surface backdrop-blur-sm md:p-8">
        <header className="mb-8 flex flex-col gap-5 border-b border-stone-200/90 pb-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-700">
              Project tracker
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 md:text-[1.65rem]">
              Multi-view board
            </h1>
          </div>
          <CollaborationBar />
        </header>

        <FiltersBar filters={filters} onChange={applyFilters} />

        <div
          className="mt-6 inline-flex flex-wrap gap-1 rounded-xl bg-stone-100/90 p-1 ring-1 ring-stone-200/80"
          role="tablist"
          aria-label="View mode"
        >
          {VIEWS.map((v) => (
            <button
              key={v.id}
              type="button"
              role="tab"
              aria-selected={viewMode === v.id}
              onClick={() => setViewMode(v.id)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                viewMode === v.id
                  ? "bg-white text-teal-900 shadow-sm ring-1 ring-stone-200/80"
                  : "text-slate-600 hover:bg-white/60 hover:text-slate-900"
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>

        <main className="mt-8">
          {viewMode === "kanban" && <KanbanBoard />}
          {viewMode === "list" && (
            <VirtualTaskList
              onClearFilters={() => applyFilters(EMPTY_FILTERS)}
            />
          )}
          {viewMode === "timeline" && <TimelineView />}
        </main>
      </div>
    </div>
  );
}
