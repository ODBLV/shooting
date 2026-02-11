import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, ClipboardList } from "lucide-react";
import type { Tournament, User, Participant } from "@shared/schema";

export default function AdminParticipants() {
  const [open, setOpen] = useState(false);
  const [selectedTournament, setSelectedTournament] = useState("");
  const [selectedUser, setSelectedUser] = useState("");
  const { toast } = useToast();

  const { data: tournaments } = useQuery<Tournament[]>({ queryKey: ["/api/tournaments"] });
  const { data: users } = useQuery<User[]>({ queryKey: ["/api/users"] });
  const { data: participants, isLoading } = useQuery<(Participant & { userName?: string; tournamentName?: string })[]>({
    queryKey: ["/api/participants"],
  });

  const createMutation = useMutation({
    mutationFn: () =>
      apiRequest("POST", "/api/participants", {
        tournamentId: selectedTournament,
        userId: selectedUser,
        registeredAt: new Date().toISOString(),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/participants"] });
      toast({ title: "Participant registered" });
      setOpen(false);
      setSelectedTournament("");
      setSelectedUser("");
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/participants/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/participants"] });
      toast({ title: "Participant removed" });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const getUserName = (userId: string) =>
    users?.find((u) => u.id === userId)?.fullName || "Unknown";
  const getTournamentName = (tId: string) =>
    tournaments?.find((t) => t.id === tId)?.name || "Unknown";
  const getTournamentDiscipline = (tId: string) =>
    tournaments?.find((t) => t.id === tId)?.discipline || "target";

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-admin-participants-title">Manage Participants</h1>
          <p className="text-muted-foreground text-sm mt-1">Register shooters for tournaments</p>
        </div>
        <Button onClick={() => setOpen(true)} data-testid="button-add-participant">
          <Plus className="w-4 h-4 mr-2" />
          Register Participant
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : participants && participants.length > 0 ? (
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
                      <TableCell>
                        <Badge variant={getTournamentDiscipline(p.tournamentId) === "target" ? "default" : "secondary"}>
                          {getTournamentDiscipline(p.tournamentId) === "target" ? "Target" : "Clay"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {new Date(p.registeredAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button size="icon" variant="ghost" onClick={() => deleteMutation.mutate(p.id)} data-testid={`button-remove-participant-${p.id}`}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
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
          <DialogHeader>
            <DialogTitle>Register Participant</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Tournament</label>
              <Select value={selectedTournament} onValueChange={setSelectedTournament}>
                <SelectTrigger data-testid="select-participant-tournament"><SelectValue placeholder="Select tournament" /></SelectTrigger>
                <SelectContent>
                  {tournaments?.map((t) => (
                    <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Shooter</label>
              <Select value={selectedUser} onValueChange={setSelectedUser}>
                <SelectTrigger data-testid="select-participant-user"><SelectValue placeholder="Select user" /></SelectTrigger>
                <SelectContent>
                  {users?.filter((u) => u.role === "user").map((u) => (
                    <SelectItem key={u.id} value={u.id}>{u.fullName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button
                onClick={() => createMutation.mutate()}
                disabled={!selectedTournament || !selectedUser || createMutation.isPending}
                data-testid="button-save-participant"
              >
                Register
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
