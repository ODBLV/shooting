import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Target } from "lucide-react";
import type { Tournament, User, Participant, Result } from "@shared/schema";

export default function AdminResults() {
  const [open, setOpen] = useState(false);
  const [selectedTournament, setSelectedTournament] = useState("");
  const [selectedParticipant, setSelectedParticipant] = useState("");
  const [series, setSeries] = useState(1);
  const [shots, setShots] = useState<number[]>([]);
  const [editingResult, setEditingResult] = useState<Result | null>(null);
  const { toast } = useToast();

  const { data: tournaments } = useQuery<Tournament[]>({ queryKey: ["/api/tournaments"] });
  const { data: users } = useQuery<User[]>({ queryKey: ["/api/users"] });
  const { data: participants } = useQuery<Participant[]>({ queryKey: ["/api/participants"] });
  const { data: results, isLoading } = useQuery<Result[]>({ queryKey: ["/api/results"] });

  const tournament = tournaments?.find((t) => t.id === selectedTournament);

  useEffect(() => {
    if (tournament) {
      const count = tournament.shotsPerSeries;
      setShots(new Array(count).fill(0));
    }
  }, [tournament]);

  const getUserName = (userId: string) =>
    users?.find((u) => u.id === userId)?.fullName || "Unknown";
  const getTournamentName = (tId: string) =>
    tournaments?.find((t) => t.id === tId)?.name || "Unknown";
  const getTournament = (tId: string) =>
    tournaments?.find((t) => t.id === tId);

  const tournamentParticipants = participants?.filter(
    (p) => p.tournamentId === selectedTournament
  );

  const saveMutation = useMutation({
    mutationFn: async () => {
      const totalScore = shots.reduce((a, b) => a + b, 0);
      const average = totalScore / shots.length;
      const participant = participants?.find((p) => p.id === selectedParticipant);

      const body = {
        tournamentId: selectedTournament,
        userId: participant?.userId || "",
        participantId: selectedParticipant,
        series,
        shots: JSON.stringify(shots),
        totalScore,
        average,
      };

      if (editingResult) {
        return apiRequest("PATCH", `/api/results/${editingResult.id}`, body);
      }
      return apiRequest("POST", "/api/results", body);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/results"] });
      toast({ title: editingResult ? "Result updated" : "Result saved" });
      closeDialog();
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  function openCreate() {
    setEditingResult(null);
    setSelectedTournament("");
    setSelectedParticipant("");
    setSeries(1);
    setShots([]);
    setOpen(true);
  }

  function openEdit(r: Result) {
    setEditingResult(r);
    setSelectedTournament(r.tournamentId);
    setSelectedParticipant(r.participantId);
    setSeries(r.series);
    try {
      setShots(JSON.parse(r.shots));
    } catch {
      setShots([]);
    }
    setOpen(true);
  }

  function closeDialog() {
    setOpen(false);
    setEditingResult(null);
  }

  function updateShot(index: number, value: string) {
    const num = parseInt(value) || 0;
    const disc = tournament?.discipline || "target";
    const maxVal = disc === "target" ? 10 : 1;
    const clamped = Math.max(0, Math.min(maxVal, num));
    const newShots = [...shots];
    newShots[index] = clamped;
    setShots(newShots);
  }

  const totalScore = shots.reduce((a, b) => a + b, 0);
  const average = shots.length > 0 ? totalScore / shots.length : 0;

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-admin-results-title">Enter Results</h1>
          <p className="text-muted-foreground text-sm mt-1">Score tracking and validation</p>
        </div>
        <Button onClick={openCreate} data-testid="button-add-result">
          <Plus className="w-4 h-4 mr-2" />
          New Result
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : results && results.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Shooter</TableHead>
                    <TableHead>Tournament</TableHead>
                    <TableHead>Series</TableHead>
                    <TableHead>Scores</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Average</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {results.map((r) => {
                    let shotArr: number[] = [];
                    try { shotArr = JSON.parse(r.shots); } catch { /* empty */ }
                    const t = getTournament(r.tournamentId);
                    return (
                      <TableRow key={r.id} data-testid={`row-result-${r.id}`}>
                        <TableCell className="font-medium">{getUserName(r.userId)}</TableCell>
                        <TableCell>{getTournamentName(r.tournamentId)}</TableCell>
                        <TableCell>
                          <Badge variant="outline">Series {r.series}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {shotArr.map((s, i) => (
                              <Badge
                                key={i}
                                variant="secondary"
                                className="text-xs font-mono"
                              >
                                {s}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell className="font-semibold">
                          {r.totalScore}
                          <span className="text-xs text-muted-foreground font-normal">
                            /{t ? (t.discipline === "target" ? t.shotsPerSeries * 10 : t.shotsPerSeries) : "?"}
                          </span>
                        </TableCell>
                        <TableCell>{r.average.toFixed(2)}</TableCell>
                        <TableCell className="text-right">
                          <Button size="icon" variant="ghost" onClick={() => openEdit(r)} data-testid={`button-edit-result-${r.id}`}>
                            <Pencil className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Target className="w-10 h-10 mb-2" />
              <p className="text-sm">No results entered yet</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{editingResult ? "Edit Result" : "Enter Result"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Tournament</label>
                <Select value={selectedTournament} onValueChange={setSelectedTournament} disabled={!!editingResult}>
                  <SelectTrigger data-testid="select-result-tournament"><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {tournaments?.map((t) => (
                      <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Participant</label>
                <Select value={selectedParticipant} onValueChange={setSelectedParticipant} disabled={!!editingResult}>
                  <SelectTrigger data-testid="select-result-participant"><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {tournamentParticipants?.map((p) => (
                      <SelectItem key={p.id} value={p.id}>{getUserName(p.userId)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-1.5 block">Series Number</label>
              <Input
                type="number"
                min={1}
                value={series}
                onChange={(e) => setSeries(parseInt(e.target.value) || 1)}
                data-testid="input-series-number"
              />
            </div>

            {tournament && shots.length > 0 && (
              <div>
                <div className="flex items-center justify-between gap-4 mb-2">
                  <label className="text-sm font-medium">
                    {tournament.discipline === "target" ? "Shot Scores (0-10)" : "Hits (0 or 1)"}
                  </label>
                  <div className="text-sm text-muted-foreground">
                    Total: <span className="font-semibold text-foreground">{totalScore}</span>
                    {" / "}
                    {tournament.discipline === "target" ? shots.length * 10 : shots.length}
                    {" "}&middot;{" "}
                    Avg: <span className="font-semibold text-foreground">{average.toFixed(2)}</span>
                  </div>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {shots.map((s, i) => (
                    <div key={i}>
                      <label className="text-xs text-muted-foreground mb-1 block">
                        {tournament.discipline === "target" ? `Shot ${i + 1}` : `Target ${i + 1}`}
                      </label>
                      <Input
                        type="number"
                        min={0}
                        max={tournament.discipline === "target" ? 10 : 1}
                        value={s}
                        onChange={(e) => updateShot(i, e.target.value)}
                        className="text-center font-mono"
                        data-testid={`input-shot-${i}`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={closeDialog}>Cancel</Button>
              <Button
                onClick={() => saveMutation.mutate()}
                disabled={!selectedTournament || !selectedParticipant || saveMutation.isPending}
                data-testid="button-save-result"
              >
                {editingResult ? "Update" : "Save Result"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
