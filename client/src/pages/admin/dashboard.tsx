import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Trophy, Users, Target, ClipboardList, TrendingUp, Calendar } from "lucide-react";
import type { Tournament, User } from "@shared/schema";

export default function AdminDashboard() {
  const { data: tournaments, isLoading: tLoading } = useQuery<Tournament[]>({ queryKey: ["/api/tournaments"] });
  const { data: users, isLoading: uLoading } = useQuery<User[]>({ queryKey: ["/api/users"] });

  const isLoading = tLoading || uLoading;
  const activeTournaments = tournaments?.filter((t) => t.status === "active") || [];
  const upcomingTournaments = tournaments?.filter((t) => t.status === "upcoming") || [];
  const totalUsers = users?.filter((u) => u.role === "user").length || 0;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-admin-dashboard-title">Admin Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">Overview of your shooting range</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<Trophy className="w-4 h-4" />}
          label="Total Tournaments"
          value={isLoading ? null : String(tournaments?.length || 0)}
          sub="All time"
        />
        <StatCard
          icon={<Target className="w-4 h-4" />}
          label="Active Events"
          value={isLoading ? null : String(activeTournaments.length)}
          sub="Currently running"
        />
        <StatCard
          icon={<Calendar className="w-4 h-4" />}
          label="Upcoming"
          value={isLoading ? null : String(upcomingTournaments.length)}
          sub="Scheduled"
        />
        <StatCard
          icon={<Users className="w-4 h-4" />}
          label="Registered Shooters"
          value={isLoading ? null : String(totalUsers)}
          sub="Active accounts"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-3">
            <div>
              <h3 className="font-semibold">Recent Tournaments</h3>
              <p className="text-xs text-muted-foreground">Latest events</p>
            </div>
            <TrendingUp className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-14 w-full" />
                ))}
              </div>
            ) : tournaments && tournaments.length > 0 ? (
              <div className="space-y-2">
                {tournaments.slice(0, 5).map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between gap-4 p-3 rounded-md bg-muted/50"
                    data-testid={`card-tournament-${t.id}`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{t.name}</p>
                      <p className="text-xs text-muted-foreground">{t.location} &middot; {t.date}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Badge variant={t.discipline === "target" ? "default" : "secondary"}>
                        {t.discipline === "target" ? "Target" : "Clay"}
                      </Badge>
                      <StatusBadge status={t.status} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState icon={<Trophy className="w-8 h-8" />} message="No tournaments yet" />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-3">
            <div>
              <h3 className="font-semibold">Registered Users</h3>
              <p className="text-xs text-muted-foreground">Shooter accounts</p>
            </div>
            <ClipboardList className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-14 w-full" />
                ))}
              </div>
            ) : users && users.length > 0 ? (
              <div className="space-y-2">
                {users.slice(0, 5).map((u) => (
                  <div
                    key={u.id}
                    className="flex items-center justify-between gap-4 p-3 rounded-md bg-muted/50"
                    data-testid={`card-user-${u.id}`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{u.fullName}</p>
                      <p className="text-xs text-muted-foreground">{u.email}</p>
                    </div>
                    <Badge variant={u.role === "admin" ? "default" : "secondary"}>
                      {u.role}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState icon={<Users className="w-8 h-8" />} message="No users yet" />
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

function StatusBadge({ status }: { status: string }) {
  const variant = status === "active" ? "default" : status === "completed" ? "secondary" : "outline";
  return <Badge variant={variant}>{status}</Badge>;
}

function EmptyState({ icon, message }: { icon: React.ReactNode; message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
      {icon}
      <p className="text-sm mt-2">{message}</p>
    </div>
  );
}
