import type { User } from "../types/task";

export const USERS: User[] = [
  { id: "u1", name: "Mohammed Asif" },
  { id: "u2", name: "Syeda Zohra Begum" },
  { id: "u3", name: "Venkatesh Reddy" },
  { id: "u4", name: "Padmaja Latha" },
  { id: "u5", name: "Shaik Abdul Aleem" },
  { id: "u6", name: "Kiran Kumar Reddy" },
];

export function getUserById(id: string): User | undefined {
  return USERS.find((u) => u.id === id);
}
