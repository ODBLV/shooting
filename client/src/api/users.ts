import type { User } from "../types";
import { mockUsers, generateId } from "./mockData";

const MOCK_DELAY = 200;
function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

let users = [...mockUsers];

export async function getUsers(): Promise<Omit<User, "password">[]> {
  await delay(MOCK_DELAY);
  return users.map(({ password: _, ...u }) => u) as Omit<User, "password">[];
}

export async function createUser(data: Omit<User, "id">): Promise<User> {
  await delay(MOCK_DELAY);
  const existing = users.find((u) => u.username === data.username);
  if (existing) {
    throw new Error("Username already exists");
  }
  const newUser: User = { id: `u${generateId()}`, ...data };
  users.push(newUser);
  return newUser;
}

export async function updateUser(id: string, data: Partial<User>): Promise<User> {
  await delay(MOCK_DELAY);
  const index = users.findIndex((u) => u.id === id);
  if (index === -1) {
    throw new Error("User not found");
  }
  const updated = { ...users[index], ...data };
  if (data.password === "") {
    updated.password = users[index].password;
  }
  users[index] = updated;
  return updated;
}

export async function deleteUser(id: string): Promise<void> {
  await delay(MOCK_DELAY);
  users = users.filter((u) => u.id !== id);
}
