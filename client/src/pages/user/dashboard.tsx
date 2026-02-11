import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Trophy, Target, TrendingUp, Award } from "lucide-react";
import type { Tournament, Result, Participant } from "@shared/schema";

export default function UserDashboard() {
  const { user } = useAuth();
  const { data: tournaments, isLoading: tLoading } = useQuery<Tournament[]>({ queryKey: ["/api/tournaments"] });
  const { data: results, isLoading: rLoading } = useQuery<Result[]>({ queryKey: ["/api/results"] });
  const { data: participants, isLoading: pLoading } = useQuery<Participant[]>({ queryKey: ["/api/participants"] });

  const isLoading = tLoading || rLoading || pLoading;

  const myParticipations = participants?.filter((p) => p.userId === user?.id) || [];
  const myResults = results?.filter((r) => r.userId === user?.id) || [];
  const myTournamentIds = new Set(myParticipations.map((p) => p.tournamentId));
  const myTournaments = tournaments?.filter((t) => myTournamentIds.has(t.id)) || [];

  const overallAvg = myResults.length > 0
    ? myResults.reduce((sum, r) => sum + r.average, 0) / myResults.length
    : 0;
  const bestScore = myResults.length > 0
    ? Math.max(...myResults.map((r) => r.totalScore))
    : 0;
  const totalTournaments = myTournaments.length;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-user-dashboard-title">
          Welcome, {user?.fullName || "Shooter"}
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Your personal shooting statistics</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<Trophy className="w-4 h-4" />}
          label="Tournaments"
          value={isLoading ? null : String(totalTournaments)}
          sub="Participated"
        />
        <StatCard
          icon={<Target className="w-4 h-4" />}
          label="Total Rounds"
          value={isLoading ? null : String(myResults.length)}
          sub="Scored"
        />
        <StatCard
          icon={<TrendingUp className="w-4 h-4" />}
          label="Overall Average"
          value={isLoading ? null : overallAvg.toFixed(2)}
          sub="Per shot"
        />
        <StatCard
          icon={<Award className="w-4 h-4" />}
          label="Best Score"
          value={isLoading ? null : String(bestScore)}
          sub="Single series"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <h3 className="font-semibold">My Tournaments</h3>
            <p className="text-xs text-muted-foreground">Events you've participated in</p>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => <Skeleton key={i} className="h-14 w-full" />)}
              </div>
            ) : myTournaments.length > 0 ? (
              <div className="space-y-2">
                {myTournaments.map((t) => {
                  const tResults = myResults.filter((r) => r.tournamentId === t.id);
                  const tAvg = tResults.length > 0
                    ? tResults.reduce((s, r) => s + r.average, 0) / tResults.length
                    : 0;
                  return (
                    <div
                      key={t.id}
                      className="flex items-center justify-between gap-4 p-3 rounded-md bg-muted/50"
                      data-testid={`card-my-tournament-${t.id}`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{t.name}</p>
                        <p className="text-xs text-muted-foreground">{t.date} &middot; {t.location}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="text-sm font-mono font-semibold">{tAvg.toFixed(1)}</span>
                        <Badge variant={t.discipline === "target" ? "default" : "secondary"}>
                          {t.discipline === "target" ? "Target" : "Clay"}
                        </Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                <Trophy className="w-8 h-8 mb-2" />
                <p className="text-sm">No tournaments yet</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <h3 className="font-semibold">Recent Scores</h3>
            <p className="text-xs text-muted-foreground">Your latest results</p>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => <Skeleton key={i} className="h-14 w-full" />)}
              </div>
            ) : myResults.length > 0 ? (
              <div className="space-y-2">
                {myResults.slice(0, 5).map((r) => {
                  const t = tournaments?.find((t) => t.id === r.tournamentId);
                  const maxScore = t ? (t.discipline === "target" ? t.shotsPerSeries * 10 : t.shotsPerSeries) : 0;
                  return (
                    <div
                      key={r.id}
                      className="flex items-center justify-between gap-4 p-3 rounded-md bg-muted/50"
                      data-testid={`card-my-result-${r.id}`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{t?.name || "Unknown"}</p>
                        <p className="text-xs text-muted-foreground">Series {r.series}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-sm font-semibold font-mono">
                          {r.totalScore}<span className="text-muted-foreground font-normal">/{maxScore}</span>
                        </p>
                        <p className="text-xs text-muted-foreground">avg {r.average.toFixed(2)}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                <Target className="w-8 h-8 mb-2" />
                <p className="text-sm">No scores recorded yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, sub }: { icon: React.ReactNode; label: string; value: string | null; sub: string }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between gap-4 mb-3">
          <span className="text-xs font-medium text-muted-foreground">{label}</span>
          <div className="text-primary">{icon}</div>
        </div>
        {value === null ? (
          <Skeleton className="h-8 w-16" />
        ) : (
          <div className="text-2xl font-bold" data-testid={`stat-${label.toLowerCase().replace(/\s/g, "-")}`}>{value}</div>
        )}
        <p className="text-xs text-muted-foreground mt-1">{sub}</p>
      </CardContent>
    </Card>
  );
}
