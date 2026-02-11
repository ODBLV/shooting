import type { Tournament } from "../types";
import { mockTournaments, generateId } from "./mockData";

const MOCK_DELAY = 200;
function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

let tournaments = [...mockTournaments];

export async function getTournaments(): Promise<Tournament[]> {
  await delay(MOCK_DELAY);
  return [...tournaments];
}

export async function getTournament(id: string): Promise<Tournament> {
  await delay(MOCK_DELAY);
  const t = tournaments.find((t) => t.id === id);
  if (!t) throw new Error("Tournament not found");
  return { ...t };
}

export async function createTournament(data: Omit<Tournament, "id">): Promise<Tournament> {
  await delay(MOCK_DELAY);
  const newT: Tournament = { id: `t${generateId()}`, ...data };
  tournaments.push(newT);
  return newT;
}

export async function updateTournament(id: string, data: Partial<Tournament>): Promise<Tournament> {
  await delay(MOCK_DELAY);
  const index = tournaments.findIndex((t) => t.id === id);
  if (index === -1) throw new Error("Tournament not found");
  tournaments[index] = { ...tournaments[index], ...data };
  return tournaments[index];
}

export async function deleteTournament(id: string): Promise<void> {
  await delay(MOCK_DELAY);
  tournaments = tournaments.filter((t) => t.id !== id);
}
