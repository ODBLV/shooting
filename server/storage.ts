import {
  type User, type InsertUser,
  type Tournament, type InsertTournament,
  type Participant, type InsertParticipant,
  type Result, type InsertResult,
  users, tournaments, participants, results,
} from "@shared/schema";
import { drizzle } from "drizzle-orm/node-postgres";
import { eq } from "drizzle-orm";
import pg from "pg";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUsers(): Promise<User[]>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, data: Partial<InsertUser>): Promise<User | undefined>;
  deleteUser(id: string): Promise<void>;

  getTournaments(): Promise<Tournament[]>;
  getTournament(id: string): Promise<Tournament | undefined>;
  createTournament(t: InsertTournament): Promise<Tournament>;
  updateTournament(id: string, data: Partial<InsertTournament>): Promise<Tournament | undefined>;
  deleteTournament(id: string): Promise<void>;

  getParticipants(): Promise<Participant[]>;
  getParticipant(id: string): Promise<Participant | undefined>;
  createParticipant(p: InsertParticipant): Promise<Participant>;
  deleteParticipant(id: string): Promise<void>;

  getResults(): Promise<Result[]>;
  getResult(id: string): Promise<Result | undefined>;
  createResult(r: InsertResult): Promise<Result>;
  updateResult(id: string, data: Partial<InsertResult>): Promise<Result | undefined>;
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async getUsers(): Promise<User[]> {
    return db.select().from(users);
  }

  async createUser(data: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(data).returning();
    return user;
  }

  async updateUser(id: string, data: Partial<InsertUser>): Promise<User | undefined> {
    const [user] = await db.update(users).set(data).where(eq(users.id, id)).returning();
    return user;
  }

  async deleteUser(id: string): Promise<void> {
    await db.delete(users).where(eq(users.id, id));
  }

  async getTournaments(): Promise<Tournament[]> {
    return db.select().from(tournaments);
  }

  async getTournament(id: string): Promise<Tournament | undefined> {
    const [t] = await db.select().from(tournaments).where(eq(tournaments.id, id));
    return t;
  }

  async createTournament(data: InsertTournament): Promise<Tournament> {
    const [t] = await db.insert(tournaments).values(data).returning();
    return t;
  }

  async updateTournament(id: string, data: Partial<InsertTournament>): Promise<Tournament | undefined> {
    const [t] = await db.update(tournaments).set(data).where(eq(tournaments.id, id)).returning();
    return t;
  }

  async deleteTournament(id: string): Promise<void> {
    await db.delete(results).where(eq(results.tournamentId, id));
    await db.delete(participants).where(eq(participants.tournamentId, id));
    await db.delete(tournaments).where(eq(tournaments.id, id));
  }

  async getParticipants(): Promise<Participant[]> {
    return db.select().from(participants);
  }

  async getParticipant(id: string): Promise<Participant | undefined> {
    const [p] = await db.select().from(participants).where(eq(participants.id, id));
    return p;
  }

  async createParticipant(data: InsertParticipant): Promise<Participant> {
    const [p] = await db.insert(participants).values(data).returning();
    return p;
  }

  async deleteParticipant(id: string): Promise<void> {
    await db.delete(participants).where(eq(participants.id, id));
  }

  async getResults(): Promise<Result[]> {
    return db.select().from(results);
  }

  async getResult(id: string): Promise<Result | undefined> {
    const [r] = await db.select().from(results).where(eq(results.id, id));
    return r;
  }

  async createResult(data: InsertResult): Promise<Result> {
    const [r] = await db.insert(results).values(data).returning();
    return r;
  }

  async updateResult(id: string, data: Partial<InsertResult>): Promise<Result | undefined> {
    const [r] = await db.update(results).set(data).where(eq(results.id, id)).returning();
    return r;
  }
}

export const storage = new DatabaseStorage();
