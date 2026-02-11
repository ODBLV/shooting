import type { Participant } from "../types";
import { mockParticipants, generateId } from "./mockData";

const MOCK_DELAY = 200;
function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

let participants = [...mockParticipants];

export async function getParticipants(): Promise<Participant[]> {
  await delay(MOCK_DELAY);
  return [...participants];
}

export async function createParticipant(data: Omit<Participant, "id">): Promise<Participant> {
  await delay(MOCK_DELAY);
  const duplicate = participants.find(
    (p) => p.tournamentId === data.tournamentId && p.userId === data.userId
  );
  if (duplicate) {
    throw new Error("User is already registered for this tournament");
  }
  const newP: Participant = { id: `p${generateId()}`, ...data };
  participants.push(newP);
  return newP;
}

export async function deleteParticipant(id: string): Promise<void> {
  await delay(MOCK_DELAY);
  participants = participants.filter((p) => p.id !== id);
}
