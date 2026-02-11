import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Trophy, MapPin, Calendar, Users, Search, ChevronRight } from "lucide-react";
import { useState } from "react";
import type { Tournament, Participant } from "@shared/schema";

export default function UserTournaments() {
  const [search, setSearch] = useState("");
  const { data: tournaments, isLoading } = useQuery<Tournament[]>({ queryKey: ["/api/tournaments"] });
  const { data: participants } = useQuery<Participant[]>({ queryKey: ["/api/participants"] });

  const filtered = tournaments?.filter(
    (t) =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.location.toLowerCase().includes(search.toLowerCase())
  );

  const getParticipantCount = (tournamentId: string) =>
    participants?.filter((p) => p.tournamentId === tournamentId).length || 0;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-tournaments-title">Tournaments</h1>
        <p className="text-muted-foreground text-sm mt-1">Browse all shooting events</p>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search tournaments..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
          data-testid="input-search-tournaments"
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}><CardContent className="p-5"><Skeleton className="h-32" /></CardContent></Card>
          ))}
        </div>
      ) : filtered && filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((t) => (
            <Link key={t.id} href={`/tournaments/${t.id}`}>
              <Card className="hover-elevate cursor-pointer" data-testid={`card-tournament-${t.id}`}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <Badge variant={t.discipline === "target" ? "default" : "secondary"}>
                      {t.discipline === "target" ? "Target Shooting" : "Clay Pigeon"}
                    </Badge>
                    <Badge variant={t.status === "active" ? "default" : t.status === "completed" ? "secondary" : "outline"}>
                      {t.status}
                    </Badge>
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{t.name}</h3>
                  {t.description && (
                    <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{t.description}</p>
                  )}
                  <div className="space-y-1.5 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{t.date}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{t.location}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-3.5 h-3.5" />
                      <span>{getParticipantCount(t.id)} / {t.maxParticipants} participants</span>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center text-primary text-sm font-medium">
                    View Details
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
          <Trophy className="w-12 h-12 mb-3" />
          <p>{search ? "No tournaments match your search" : "No tournaments available"}</p>
        </div>
      )}
    </div>
  );
}
