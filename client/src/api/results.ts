import type { Result } from "../types";
import { mockResults, generateId } from "./mockData";

const MOCK_DELAY = 200;
function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

let results = [...mockResults];

export async function getResults(): Promise<Result[]> {
  await delay(MOCK_DELAY);
  return [...results];
}

export async function createResult(data: Omit<Result, "id">): Promise<Result> {
  await delay(MOCK_DELAY);
  const newR: Result = { id: `r${generateId()}`, ...data };
  results.push(newR);
  return newR;
}

export async function updateResult(id: string, data: Partial<Result>): Promise<Result> {
  await delay(MOCK_DELAY);
  const index = results.findIndex((r) => r.id === id);
  if (index === -1) throw new Error("Result not found");
  results[index] = { ...results[index], ...data };
  return results[index];
}
