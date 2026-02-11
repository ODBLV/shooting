import { storage } from "./storage";
import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

export async function seedDatabase() {
  const existingUsers = await storage.getUsers();
  if (existingUsers.length > 0) return;

  console.log("Seeding database with initial data...");

  const admin = await storage.createUser({
    username: "admin",
    password: await hashPassword("admin123"),
    fullName: "Range Master",
    email: "admin@rangescore.com",
    role: "admin",
    active: true,
  });

  const user1 = await storage.createUser({
    username: "jdoe",
    password: await hashPassword("user123"),
    fullName: "John Doe",
    email: "john.doe@example.com",
    role: "user",
    active: true,
  });

  const user2 = await storage.createUser({
    username: "msmith",
    password: await hashPassword("user123"),
    fullName: "Maria Smith",
    email: "maria.smith@example.com",
    role: "user",
    active: true,
  });

  const user3 = await storage.createUser({
    username: "rwilson",
    password: await hashPassword("user123"),
    fullName: "Robert Wilson",
    email: "robert.wilson@example.com",
    role: "user",
    active: true,
  });

  const user4 = await storage.createUser({
    username: "achen",
    password: await hashPassword("user123"),
    fullName: "Anna Chen",
    email: "anna.chen@example.com",
    role: "user",
    active: true,
  });

  const t1 = await storage.createTournament({
    name: "Spring Championship 2026",
    description: "Annual spring target shooting championship with 10-shot series. Open to all registered members.",
    discipline: "target",
    status: "active",
    date: "2026-03-15",
    location: "Eagle Eye Range, Denver",
    maxParticipants: 40,
    seriesCount: 3,
    shotsPerSeries: 10,
  });

  const t2 = await storage.createTournament({
    name: "Clay Masters Open",
    description: "Premier clay pigeon competition featuring 25-target rounds with multiple series.",
    discipline: "clay",
    status: "active",
    date: "2026-04-20",
    location: "Valley Sporting Clays, Boulder",
    maxParticipants: 30,
    seriesCount: 2,
    shotsPerSeries: 25,
  });

  const t3 = await storage.createTournament({
    name: "Summer Precision Cup",
    description: "High-precision target event for advanced shooters. Top 3 receive medals and cash prizes.",
    discipline: "target",
    status: "upcoming",
    date: "2026-07-10",
    location: "Mountain View Range, Aspen",
    maxParticipants: 50,
    seriesCount: 2,
    shotsPerSeries: 10,
  });

  const t4 = await storage.createTournament({
    name: "Winter Clay Classic",
    description: "End-of-season clay pigeon tournament with festive atmosphere.",
    discipline: "clay",
    status: "completed",
    date: "2025-12-05",
    location: "Pineridge Club, Vail",
    maxParticipants: 25,
    seriesCount: 3,
    shotsPerSeries: 25,
  });

  const p1 = await storage.createParticipant({ tournamentId: t1.id, userId: user1.id, registeredAt: "2026-02-01T10:00:00Z" });
  const p2 = await storage.createParticipant({ tournamentId: t1.id, userId: user2.id, registeredAt: "2026-02-02T14:00:00Z" });
  const p3 = await storage.createParticipant({ tournamentId: t1.id, userId: user3.id, registeredAt: "2026-02-03T09:00:00Z" });
  const p4 = await storage.createParticipant({ tournamentId: t1.id, userId: user4.id, registeredAt: "2026-02-04T11:00:00Z" });

  const p5 = await storage.createParticipant({ tournamentId: t2.id, userId: user1.id, registeredAt: "2026-03-01T10:00:00Z" });
  const p6 = await storage.createParticipant({ tournamentId: t2.id, userId: user2.id, registeredAt: "2026-03-02T10:00:00Z" });
  const p7 = await storage.createParticipant({ tournamentId: t2.id, userId: user3.id, registeredAt: "2026-03-03T10:00:00Z" });

  const p8 = await storage.createParticipant({ tournamentId: t4.id, userId: user1.id, registeredAt: "2025-11-01T10:00:00Z" });
  const p9 = await storage.createParticipant({ tournamentId: t4.id, userId: user4.id, registeredAt: "2025-11-02T10:00:00Z" });

  await storage.createResult({
    tournamentId: t1.id, userId: user1.id, participantId: p1.id, series: 1,
    shots: JSON.stringify([9, 10, 8, 9, 10, 7, 9, 10, 8, 9]), totalScore: 89, average: 8.9,
  });
  await storage.createResult({
    tournamentId: t1.id, userId: user1.id, participantId: p1.id, series: 2,
    shots: JSON.stringify([10, 9, 9, 10, 8, 10, 9, 8, 10, 9]), totalScore: 92, average: 9.2,
  });
  await storage.createResult({
    tournamentId: t1.id, userId: user2.id, participantId: p2.id, series: 1,
    shots: JSON.stringify([8, 9, 10, 10, 9, 8, 7, 10, 9, 10]), totalScore: 90, average: 9.0,
  });
  await storage.createResult({
    tournamentId: t1.id, userId: user2.id, participantId: p2.id, series: 2,
    shots: JSON.stringify([10, 10, 9, 8, 9, 10, 10, 9, 8, 9]), totalScore: 92, average: 9.2,
  });
  await storage.createResult({
    tournamentId: t1.id, userId: user3.id, participantId: p3.id, series: 1,
    shots: JSON.stringify([7, 8, 9, 8, 7, 9, 10, 8, 9, 8]), totalScore: 83, average: 8.3,
  });
  await storage.createResult({
    tournamentId: t1.id, userId: user4.id, participantId: p4.id, series: 1,
    shots: JSON.stringify([10, 10, 10, 9, 10, 10, 9, 10, 10, 10]), totalScore: 98, average: 9.8,
  });

  const clayShots1 = Array.from({ length: 25 }, () => Math.random() > 0.2 ? 1 : 0);
  const clayShots2 = Array.from({ length: 25 }, () => Math.random() > 0.25 ? 1 : 0);
  const clayShots3 = Array.from({ length: 25 }, () => Math.random() > 0.15 ? 1 : 0);

  await storage.createResult({
    tournamentId: t2.id, userId: user1.id, participantId: p5.id, series: 1,
    shots: JSON.stringify(clayShots1), totalScore: clayShots1.reduce((a, b) => a + b, 0),
    average: clayShots1.reduce((a, b) => a + b, 0) / 25,
  });
  await storage.createResult({
    tournamentId: t2.id, userId: user2.id, participantId: p6.id, series: 1,
    shots: JSON.stringify(clayShots2), totalScore: clayShots2.reduce((a, b) => a + b, 0),
    average: clayShots2.reduce((a, b) => a + b, 0) / 25,
  });
  await storage.createResult({
    tournamentId: t2.id, userId: user3.id, participantId: p7.id, series: 1,
    shots: JSON.stringify(clayShots3), totalScore: clayShots3.reduce((a, b) => a + b, 0),
    average: clayShots3.reduce((a, b) => a + b, 0) / 25,
  });

  const winterShots1 = Array.from({ length: 25 }, () => Math.random() > 0.18 ? 1 : 0);
  const winterShots2 = Array.from({ length: 25 }, () => Math.random() > 0.22 ? 1 : 0);

  await storage.createResult({
    tournamentId: t4.id, userId: user1.id, participantId: p8.id, series: 1,
    shots: JSON.stringify(winterShots1), totalScore: winterShots1.reduce((a, b) => a + b, 0),
    average: winterShots1.reduce((a, b) => a + b, 0) / 25,
  });
  await storage.createResult({
    tournamentId: t4.id, userId: user4.id, participantId: p9.id, series: 1,
    shots: JSON.stringify(winterShots2), totalScore: winterShots2.reduce((a, b) => a + b, 0),
    average: winterShots2.reduce((a, b) => a + b, 0) / 25,
  });

  console.log("Database seeded successfully!");
}
