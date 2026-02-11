import type { LoginCredentials, AuthResponse } from "../types";
import { mockUsers } from "./mockData";

const MOCK_DELAY = 300;

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function login(credentials: LoginCredentials): Promise<AuthResponse> {
  await delay(MOCK_DELAY);

  const user = mockUsers.find(
    (u) => u.username === credentials.username && u.password === credentials.password
  );

  if (!user) {
    throw new Error("Invalid username or password");
  }

  if (!user.active) {
    throw new Error("Account is inactive");
  }

  const { password: _, ...safeUser } = user;
  const token = `mock-jwt-token-${user.id}-${Date.now()}`;

  localStorage.setItem("auth_token", token);
  localStorage.setItem("auth_user", JSON.stringify(safeUser));

  return { user: safeUser, token };
}

export async function logout(): Promise<void> {
  await delay(100);
  localStorage.removeItem("auth_token");
  localStorage.removeItem("auth_user");
}

export async function getCurrentUser(): Promise<AuthResponse["user"] | null> {
  await delay(100);
  const token = localStorage.getItem("auth_token");
  const userStr = localStorage.getItem("auth_user");

  if (!token || !userStr) {
    return null;
  }

  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
}
