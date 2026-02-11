import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Trophy, MapPin, Calendar, Users, Target, Award, Loader2 } from "lucide-react";
import { getTournament } from "@/api/tournaments";
import { getParticipants, createParticipant } from "@/api/participants";
import { getResults } from "@/api/results";
import { getUsers } from "@/api/users";
import type { Tournament, Participant, Result } from "@/types";

interface LeaderboardEntry {
  userId: string;
  totalScore: number;
  average: number;
  seriesCount: number;
  bestSeriesScore: number;
}

function computeLeaderboard(results: Result[]): LeaderboardEntry[] {
  if (!results.length) return [];

  const map = new Map<string, { totalScore: number; totalAvg: number; count: number; bestScore: number }>();
  results.forEach((r) => {
    const existing = map.get(r.userId) || { totalScore: 0, totalAvg: 0, count: 0, bestScore: 0 };
    existing.totalScore += r.totalScore;
    existing.totalAvg += r.average;
    existing.count += 1;
    existing.bestScore = Math.max(existing.bestScore, r.totalScore);
    map.set(r.userId, existing);
  });

  const entries: LeaderboardEntry[] = Array.from(map.entries()).map(([userId, data]) => ({
    userId,
    totalScore: data.totalScore,
    average: data.count > 0 ? data.totalAvg / data.count : 0,
    seriesCount: data.count,
    bestSeriesScore: data.bestScore,
  }));

  entries.sort((a, b) => {
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
    if (b.bestSeriesScore !== a.bestSeriesScore) return b.bestSeriesScore - a.bestSeriesScore;
    return b.average - a.average;
  });

  return entries;
}

export default function TournamentDetails() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { toast } = useToast();

  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isJoining, setIsJoining] = useState(false);

  useEffect(() => {
    async function load() {
      if (!id) return;
      try {
        const [t, allP, allR, allU] = await Promise.all([
          getTournament(id),
          getParticipants(),
          getResults(),
          getUsers(),
        ]);
        setTournament(t);
        setParticipants(allP.filter((p) => p.tournamentId === id));
        setResults(allR.filter((r) => r.tournamentId === id));
        setUsers(allU);
      } catch {
        setTournament(null);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [id]);

  const isParticipant = participants.some((p) => p.userId === user?.id);
  const getUserName = (userId: string) => users.find((u) => u.id === userId)?.fullName || "Unknown";
  const leaderboard = computeLeaderboard(results);

  async function handleJoin() {
    if (!id || !user) return;
    setIsJoining(true);
    try {
      await createParticipant({ tournamentId: id, userId: user.id, registeredAt: new Date().toISOString() });
      toast({ title: "Joined tournament successfully" });
      const allP = await getParticipants();
      setParticipants(allP.filter((p) => p.tournamentId === id));
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setIsJoining(false);
    }
  }

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!tournament) {
    return (
      <div className="p-6 flex flex-col items-center justify-center py-16 text-muted-foreground">
        <Trophy className="w-12 h-12 mb-3" />
        <p>Tournament not found</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <Badge variant={tournament.discipline === "target" ? "default" : "secondary"}>
              {tournament.discipline === "target" ? "Target Shooting" : "Clay Pigeon"}
            </Badge>
            <Badge variant={tournament.status === "active" ? "default" : tournament.status === "completed" ? "secondary" : "outline"}>
              {tournament.status}
            </Badge>
          </div>
          <h1 className="text-2xl font-bold" data-testid="text-tournament-name">{tournament.name}</h1>
          {tournament.description && <p className="text-muted-foreground mt-1">{tournament.description}</p>}
        </div>
        {!isParticipant && tournament.status !== "completed" && user?.role === "user" && (
          <Button onClick={handleJoin} disabled={isJoining} data-testid="button-join-tournament">
            {isJoining && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Join Tournament
          </Button>
        )}
        {isParticipant && <Badge variant="default">Registered</Badge>}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Calendar className="w-5 h-5 text-primary flex-shrink-0" />
            <div><p className="text-xs text-muted-foreground">Date</p><p className="text-sm font-medium">{tournament.date}</p></div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <MapPin className="w-5 h-5 text-primary flex-shrink-0" />
            <div><p className="text-xs text-muted-foreground">Location</p><p className="text-sm font-medium">{tournament.location}</p></div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Users className="w-5 h-5 text-primary flex-shrink-0" />
            <div><p className="text-xs text-muted-foreground">Participants</p><p className="text-sm font-medium">{participants.length} / {tournament.maxParticipants}</p></div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Target className="w-5 h-5 text-primary flex-shrink-0" />
            <div><p className="text-xs text-muted-foreground">Format</p><p className="text-sm font-medium">{tournament.seriesCount} series &times; {tournament.shotsPerSeries} {tournament.discipline === "target" ? "shots" : "targets"}</p></div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="scores">
        <TabsList>
          <TabsTrigger value="scores" data-testid="tab-user-scores">Scores ({results.length})</TabsTrigger>
          <TabsTrigger value="leaderboard" data-testid="tab-user-leaderboard">Leaderboard</TabsTrigger>
        </TabsList>

        <TabsContent value="scores" className="mt-4">
          <Card>
            <CardHeader className="pb-3">
              <h2 className="font-semibold">All Scores</h2>
              <p className="text-xs text-muted-foreground">Shot-by-shot results for every participant</p>
            </CardHeader>
            <CardContent>
              {results.length > 0 ? (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Shooter</TableHead>
                        <TableHead>Series</TableHead>
                        <TableHead>Scores</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>Average</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {results.map((r) => {
                        let shotArr: number[] = [];
                        try { shotArr = JSON.parse(r.shots); } catch { /* empty */ }
                        const isClay = tournament.discipline === "clay";
                        const maxTotal = isClay ? tournament.shotsPerSeries : tournament.shotsPerSeries * 10;
                        return (
                          <TableRow key={r.id} className={r.userId === user?.id ? "bg-primary/5" : ""} data-testid={`row-score-${r.id}`}>
                            <TableCell className="font-medium">{getUserName(r.userId)}</TableCell>
                            <TableCell><Badge variant="outline">Series {r.series}</Badge></TableCell>
                            <TableCell>
                              {isClay ? (
                                <div className="flex flex-wrap gap-1 max-w-md">
                                  {shotArr.map((s, i) => (
                                    <div
                                      key={i}
                                      className={`w-5 h-5 rounded-full ${
                                        s === 1
                                          ? "bg-emerald-500"
                                          : "bg-muted-foreground/15 dark:bg-muted-foreground/10"
                                      }`}
                                      title={`Target ${i + 1}: ${s === 1 ? "Hit" : "Miss"}`}
                                    />
                                  ))}
                                </div>
                              ) : (
                                <div className="flex flex-wrap gap-1">
                                  {shotArr.map((s, i) => (
                                    <Badge key={i} variant="secondary" className="text-xs font-mono">{s}</Badge>
                                  ))}
                                </div>
                              )}
                            </TableCell>
                            <TableCell className="font-semibold font-mono">
                              {r.totalScore}
                              <span className="text-xs text-muted-foreground font-normal">/{maxTotal}</span>
                            </TableCell>
                            <TableCell className="font-mono">{r.average.toFixed(2)}</TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Target className="w-8 h-8 mb-2" />
                  <p className="text-sm">No scores entered yet</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="leaderboard" className="mt-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-primary" />
                <h2 className="font-semibold">Leaderboard</h2>
              </div>
              <p className="text-xs text-muted-foreground">Ranked by total score. Ties broken by highest single-series score, then by best average.</p>
            </CardHeader>
            <CardContent>
              {leaderboard.length > 0 ? (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-16">Rank</TableHead>
                        <TableHead>Shooter</TableHead>
                        <TableHead>Series</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>Average</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {leaderboard.map((entry, i) => (
                        <TableRow key={entry.userId} className={entry.userId === user?.id ? "bg-primary/5" : ""} data-testid={`row-leaderboard-${i}`}>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              {i < 3 ? (
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                                  i === 0 ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400" :
                                  i === 1 ? "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300" :
                                  "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400"
                                }`}>{i + 1}</div>
                              ) : (
                                <span className="text-sm text-muted-foreground pl-1.5">{i + 1}</span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="font-medium">
                            {getUserName(entry.userId)}
                            {entry.userId === user?.id && <Badge variant="outline" className="ml-2 text-xs">You</Badge>}
                          </TableCell>
                          <TableCell className="text-muted-foreground">{entry.seriesCount}</TableCell>
                          <TableCell className="font-semibold font-mono">{entry.totalScore}</TableCell>
                          <TableCell className="font-mono">{entry.average.toFixed(2)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Target className="w-8 h-8 mb-2" />
                  <p className="text-sm">No results entered yet</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
