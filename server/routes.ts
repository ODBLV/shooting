import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { seedDatabase } from "./seed";
import session from "express-session";
import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";
import pgSession from "connect-pg-simple";

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string): Promise<boolean> {
  const [hashed, salt] = stored.split(".");
  const buf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return buf.toString("hex") === hashed;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  const PgStore = pgSession(session);

  app.use(
    session({
      store: new PgStore({
        conString: process.env.DATABASE_URL,
        createTableIfMissing: true,
      }),
      secret: process.env.SESSION_SECRET || "rangescore-secret-key",
      resave: false,
      saveUninitialized: false,
      cookie: {
        maxAge: 24 * 60 * 60 * 1000,
        httpOnly: true,
        secure: false,
        sameSite: "lax",
      },
    })
  );

  await seedDatabase();

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      if (!username || !password) {
        return res.status(400).json({ message: "Username and password required" });
      }

      const user = await storage.getUserByUsername(username);
      if (!user || !(await comparePasswords(password, user.password))) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      if (!user.active) {
        return res.status(403).json({ message: "Account is deactivated" });
      }

      (req.session as any).userId = user.id;
      const { password: _, ...safeUser } = user;
      res.json({ user: safeUser });
    } catch (error) {
      res.status(500).json({ message: "Login failed" });
    }
  });

  app.get("/api/auth/me", async (req, res) => {
    const userId = (req.session as any)?.userId;
    if (!userId) return res.status(401).json({ message: "Not authenticated" });

    const user = await storage.getUser(userId);
    if (!user) return res.status(401).json({ message: "User not found" });

    const { password: _, ...safeUser } = user;
    res.json(safeUser);
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy(() => {
      res.json({ message: "Logged out" });
    });
  });

  function requireAuth(req: any, res: any, next: any) {
    if (!(req.session as any)?.userId) {
      return res.status(401).json({ message: "Authentication required" });
    }
    next();
  }

  async function requireAdmin(req: any, res: any, next: any) {
    const userId = (req.session as any)?.userId;
    if (!userId) return res.status(401).json({ message: "Authentication required" });
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }
    next();
  }

  app.get("/api/users", requireAuth, async (req, res) => {
    const userId = (req.session as any)?.userId;
    const currentUser = await storage.getUser(userId);
    const all = await storage.getUsers();

    if (currentUser?.role === "admin") {
      const safe = all.map(({ password: _, ...u }) => u);
      res.json(safe);
    } else {
      const safe = all.map((u) => ({
        id: u.id,
        fullName: u.fullName,
        username: u.username,
        email: "",
        role: u.role,
        active: u.active,
      }));
      res.json(safe);
    }
  });

  app.post("/api/users", requireAdmin, async (req, res) => {
    try {
      const { username, password, fullName, email, role, active } = req.body;
      const hashed = await hashPassword(password);
      const user = await storage.createUser({
        username,
        password: hashed,
        fullName,
        email,
        role: role || "user",
        active: active !== false,
      });
      const { password: _, ...safe } = user;
      res.status(201).json(safe);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to create user" });
    }
  });

  app.patch("/api/users/:id", requireAdmin, async (req, res) => {
    try {
      const { password, ...rest } = req.body;
      const data: any = { ...rest };
      if (password && password.length > 0) {
        data.password = await hashPassword(password);
      }
      const user = await storage.updateUser(req.params.id, data);
      if (!user) return res.status(404).json({ message: "User not found" });
      const { password: _, ...safe } = user;
      res.json(safe);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to update user" });
    }
  });

  app.delete("/api/users/:id", requireAdmin, async (req, res) => {
    await storage.deleteUser(req.params.id);
    res.json({ message: "User deleted" });
  });

  app.get("/api/tournaments", requireAuth, async (_req, res) => {
    const all = await storage.getTournaments();
    res.json(all);
  });

  app.get("/api/tournaments/:id", requireAuth, async (req, res) => {
    const t = await storage.getTournament(req.params.id);
    if (!t) return res.status(404).json({ message: "Tournament not found" });
    res.json(t);
  });

  app.post("/api/tournaments", requireAdmin, async (req, res) => {
    try {
      const t = await storage.createTournament(req.body);
      res.status(201).json(t);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to create tournament" });
    }
  });

  app.patch("/api/tournaments/:id", requireAdmin, async (req, res) => {
    const t = await storage.updateTournament(req.params.id, req.body);
    if (!t) return res.status(404).json({ message: "Tournament not found" });
    res.json(t);
  });

  app.delete("/api/tournaments/:id", requireAdmin, async (req, res) => {
    await storage.deleteTournament(req.params.id);
    res.json({ message: "Tournament deleted" });
  });

  app.get("/api/participants", requireAuth, async (_req, res) => {
    const all = await storage.getParticipants();
    res.json(all);
  });

  app.post("/api/participants", requireAuth, async (req, res) => {
    try {
      const { tournamentId, userId } = req.body;
      if (!tournamentId || !userId) {
        return res.status(400).json({ message: "Tournament and user required" });
      }

      const tournament = await storage.getTournament(tournamentId);
      if (!tournament) return res.status(404).json({ message: "Tournament not found" });
      if (tournament.status === "completed") {
        return res.status(400).json({ message: "Tournament is already completed" });
      }

      const allParticipants = await storage.getParticipants();
      const tournamentParticipants = allParticipants.filter((p) => p.tournamentId === tournamentId);

      if (tournamentParticipants.some((p) => p.userId === userId)) {
        return res.status(400).json({ message: "Already registered for this tournament" });
      }

      if (tournamentParticipants.length >= tournament.maxParticipants) {
        return res.status(400).json({ message: "Tournament is full" });
      }

      const p = await storage.createParticipant(req.body);
      res.status(201).json(p);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to register" });
    }
  });

  app.delete("/api/participants/:id", requireAdmin, async (req, res) => {
    await storage.deleteParticipant(req.params.id);
    res.json({ message: "Participant removed" });
  });

  app.get("/api/results", requireAuth, async (_req, res) => {
    const all = await storage.getResults();
    res.json(all);
  });

  app.post("/api/results", requireAdmin, async (req, res) => {
    try {
      const r = await storage.createResult(req.body);
      res.status(201).json(r);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to save result" });
    }
  });

  app.patch("/api/results/:id", requireAdmin, async (req, res) => {
    const r = await storage.updateResult(req.params.id, req.body);
    if (!r) return res.status(404).json({ message: "Result not found" });
    res.json(r);
  });

  return httpServer;
}
