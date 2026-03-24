import { usePresenceStore } from "../store/presenceStore";
import { Avatar } from "./ui/Avatar";

export function CollaborationBar() {
  const users = usePresenceStore((s) => s.users);
  const n = users.length;
  if (n === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-stone-200 bg-white/90 px-4 py-2.5 shadow-surface">
      <p className="text-sm text-slate-600">
        <span className="font-semibold tabular-nums text-slate-900">{n}</span>{" "}
        {n === 1 ? "person is" : "people are"} viewing this board
      </p>
      <div className="flex -space-x-2">
        {users.map((u) => (
          <Avatar
            key={u.id}
            label={u.name}
            size="sm"
            className="ring-2 ring-white"
            style={{ backgroundColor: `${u.color}33`, color: u.color }}
          />
        ))}
      </div>
    </div>
  );
}
