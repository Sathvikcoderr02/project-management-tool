import { create } from "zustand";

export interface SimulatedUser {
  id: string;
  name: string;
  color: string;
  /** Task id they are "on" */
  taskId: string;
  mode: "view" | "edit";
}

interface PresenceStore {
  users: SimulatedUser[];
  setUsers: (users: SimulatedUser[]) => void;
}

export const usePresenceStore = create<PresenceStore>((set) => ({
  users: [],
  setUsers: (users) => set({ users }),
}));
