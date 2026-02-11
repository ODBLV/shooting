import { useState, useEffect, useCallback } from "react";
import { getParticipants, createParticipant, deleteParticipant } from "@/api/participants";
import { getTournaments } from "@/api/tournaments";
import { getUsers } from "@/api/users";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, ClipboardList } from "lucide-react";
import type { Tournament, Participant } from "@/types";

export default function AdminParticipants() {
  const [open, setOpen] = useState(false);
  const [selectedTournament, setSelectedTournament] = useState("");
  const [selectedUser, setSelectedUser] = useState("");
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  const loadAll = useCallback(async () => {
    setIsLoading(true);
    try {
      const [t, u, p] = await Promise.all([getTournaments(), getUsers(), getParticipants()]);
      setTournaments(t);
      setUsers(u);
      setParticipants(p);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  const getUserName = (userId: string) => users.find((u) => u.id === userId)?.fullName || "Unknown";
  const getTournamentName = (tId: string) => tournaments.find((t) => t.id === tId)?.name || "Unknown";
  const getTournamentDiscipline = (tId: string) => tournaments.find((t) => t.id === tId)?.discipline || "target";

  async function handleCreate() {
    setIsSaving(true);
    try {
      await createParticipant({ tournamentId: selectedTournament, userId: selectedUser, registeredAt: new Date().toISOString() });
      toast({ title: "Participant registered" });
      setOpen(false);
      setSelectedTournament("");
      setSelectedUser("");
      loadAll();
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteParticipant(id);
      toast({ title: "Participant removed" });
      loadAll();
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-admin-participants-title">Manage Participants</h1>
          <p className="text-muted-foreground text-sm mt-1">Register shooters for tournaments</p>
        </div>
        <Button onClick={() => setOpen(true)} data-testid="button-add-participant"><Plus className="w-4 h-4 mr-2" />Register Participant</Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          {isLoading ? (
            <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : participants.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Shooter</TableHead>
                    <TableHead>Tournament</TableHead>
                    <TableHead>Discipline</TableHead>
                    <TableHead>Registered</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {participants.map((p) => (
                    <TableRow key={p.id} data-testid={`row-participant-${p.id}`}>
                      <TableCell className="font-medium">{getUserName(p.userId)}</TableCell>
                      <TableCell>{getTournamentName(p.tournamentId)}</TableCell>
                      <TableCell><Badge variant={getTournamentDiscipline(p.tournamentId) === "target" ? "default" : "secondary"}>{getTournamentDiscipline(p.tournamentId) === "target" ? "Target" : "Clay"}</Badge></TableCell>
                      <TableCell className="text-muted-foreground">{new Date(p.registeredAt).toLocaleDateString()}</TableCell>
                      <TableCell className="text-right">
                        <Button size="icon" variant="ghost" onClick={() => handleDelete(p.id)} data-testid={`button-remove-participant-${p.id}`}><Trash2 className="w-4 h-4" /></Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <ClipboardList className="w-10 h-10 mb-2" />
              <p className="text-sm">No participants registered yet</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Register Participant</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Tournament</label>
              <Select value={selectedTournament} onValueChange={setSelectedTournament}>
                <SelectTrigger data-testid="select-participant-tournament"><SelectValue placeholder="Select tournament" /></SelectTrigger>
                <SelectContent>{tournaments.map((t) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Shooter</label>
              <Select value={selectedUser} onValueChange={setSelectedUser}>
                <SelectTrigger data-testid="select-participant-user"><SelectValue placeholder="Select user" /></SelectTrigger>
                <SelectContent>{users.filter((u) => u.role === "user").map((u) => <SelectItem key={u.id} value={u.id}>{u.fullName}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button onClick={handleCreate} disabled={!selectedTournament || !selectedUser || isSaving} data-testid="button-save-participant">Register</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
