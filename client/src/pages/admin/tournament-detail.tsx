import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { getTournament } from "@/api/tournaments";
import { getParticipants, createParticipant, deleteParticipant } from "@/api/participants";
import { getResults, createResult, updateResult } from "@/api/results";
import { getUsers } from "@/api/users";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowLeft, Plus, Trash2, Pencil, Trophy, Calendar, MapPin,
  Users, Target, Award, Loader2, Camera, Upload, ImagePlus, X,
  Heart, MessageSquare, User,
} from "lucide-react";
import type { Tournament, Participant, Result } from "@/types";

interface LeaderboardEntry {
  userId: string;
  userName: string;
  totalScore: number;
  average: number;
  seriesCount: number;
  bestSeriesScore: number;
}

export default function AdminTournamentDetail() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();

  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [addShooterOpen, setAddShooterOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [isAddingShooter, setIsAddingShooter] = useState(false);

  const [scoreOpen, setScoreOpen] = useState(false);
  const [scoreParticipantId, setScoreParticipantId] = useState("");
  const [scoreSeries, setScoreSeries] = useState(1);
  const [shots, setShots] = useState<number[]>([]);
  const [editingResult, setEditingResult] = useState<Result | null>(null);
  const [isSavingScore, setIsSavingScore] = useState(false);

  const [galleryUploadOpen, setGalleryUploadOpen] = useState(false);
  const [galleryCaption, setGalleryCaption] = useState("");
  const [galleryFile, setGalleryFile] = useState<File | null>(null);

  interface GalleryItem {
    id: string;
    caption: string;
    uploadedBy: string;
    uploadedAt: string;
    likes: number;
    comments: number;
  }

  const sampleGalleryByTournament: Record<string, GalleryItem[]> = {
    t1: [
      { id: "g1", caption: "Winner taking the final shot", uploadedBy: "John Doe", uploadedAt: "2026-01-15", likes: 12, comments: 3 },
      { id: "g2", caption: "All participants lined up at the range", uploadedBy: "Alice Smith", uploadedAt: "2026-01-16", likes: 8, comments: 1 },
      { id: "g3", caption: "Perfect 100 score target sheet", uploadedBy: "Bob Wilson", uploadedAt: "2026-01-17", likes: 19, comments: 4 },
    ],
    t2: [
      { id: "g4", caption: "Clay pigeon mid-flight during qualifier", uploadedBy: "Alice Smith", uploadedAt: "2026-01-20", likes: 15, comments: 2 },
      { id: "g5", caption: "Awards ceremony for top three", uploadedBy: "John Doe", uploadedAt: "2026-01-21", likes: 31, comments: 5 },
    ],
  };
  const galleryItems = id ? (sampleGalleryByTournament[id] || []) : [];

  function getPlaceholderGradient(gid: string) {
    const gradients = [
      "from-emerald-800/60 to-teal-900/80",
      "from-sky-800/60 to-blue-900/80",
      "from-emerald-800/60 to-green-900/80",
      "from-violet-800/60 to-purple-900/80",
      "from-rose-800/60 to-pink-900/80",
      "from-slate-700/60 to-gray-900/80",
    ];
    const idx = parseInt(gid.replace("g", "")) - 1;
    return gradients[idx % gradients.length];
  }

  function handleGalleryUpload() {
    toast({ title: "Photo uploaded", description: "Your photo has been added to the gallery." });
    setGalleryUploadOpen(false);
    setGalleryCaption("");
    setGalleryFile(null);
  }

  const loadAll = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const [t, allP, allR, u] = await Promise.all([
        getTournament(id),
        getParticipants(),
        getResults(),
        getUsers(),
      ]);
      setTournament(t);
      setParticipants(allP.filter((p) => p.tournamentId === id));
      setResults(allR.filter((r) => r.tournamentId === id));
      setAllUsers(u);
    } catch {
      setTournament(null);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => { loadAll(); }, [loadAll]);

  const getUserName = (userId: string) =>
    allUsers.find((u) => u.id === userId)?.fullName || "Unknown";

  const registeredUserIds = new Set(participants.map((p) => p.userId));
  const availableUsers = allUsers.filter(
    (u) => u.role === "user" && u.active && !registeredUserIds.has(u.id)
  );

  async function handleAddShooter() {
    if (!id || !selectedUserId) return;
    setIsAddingShooter(true);
    try {
      await createParticipant({
        tournamentId: id,
        userId: selectedUserId,
        registeredAt: new Date().toISOString(),
      });
      toast({ title: "Shooter added to tournament" });
      setAddShooterOpen(false);
      setSelectedUserId("");
      loadAll();
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setIsAddingShooter(false);
    }
  }

  async function handleRemoveParticipant(pId: string) {
    try {
      await deleteParticipant(pId);
      toast({ title: "Shooter removed" });
      loadAll();
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    }
  }

  function openScoreEntry(participantId: string, existingResult?: Result) {
    if (!tournament) return;
    setScoreParticipantId(participantId);
    if (existingResult) {
      setEditingResult(existingResult);
      setScoreSeries(existingResult.series);
      try { setShots(JSON.parse(existingResult.shots)); } catch { setShots(new Array(tournament.shotsPerSeries).fill(0)); }
    } else {
      setEditingResult(null);
      const existingSeriesNums = results
        .filter((r) => r.participantId === participantId)
        .map((r) => r.series);
      const nextSeries = existingSeriesNums.length > 0
        ? Math.max(...existingSeriesNums) + 1
        : 1;
      setScoreSeries(nextSeries);
      setShots(new Array(tournament.shotsPerSeries).fill(0));
    }
    setScoreOpen(true);
  }

  function updateShot(index: number, value: string) {
    if (!tournament) return;
    const num = parseInt(value) || 0;
    const maxVal = tournament.discipline === "target" ? 10 : 1;
    const clamped = Math.max(0, Math.min(maxVal, num));
    const newShots = [...shots];
    newShots[index] = clamped;
    setShots(newShots);
  }

  const totalScore = shots.reduce((a, b) => a + b, 0);
  const average = shots.length > 0 ? totalScore / shots.length : 0;

  async function handleSaveScore() {
    if (!tournament || !scoreParticipantId) return;
    setIsSavingScore(true);
    try {
      const participant = participants.find((p) => p.id === scoreParticipantId);
      const body = {
        tournamentId: tournament.id,
        userId: participant?.userId || "",
        participantId: scoreParticipantId,
        series: scoreSeries,
        shots: JSON.stringify(shots),
        totalScore,
        average,
      };
      if (editingResult) {
        await updateResult(editingResult.id, body);
        toast({ title: "Score updated" });
      } else {
        await createResult(body);
        toast({ title: "Score saved" });
      }
      setScoreOpen(false);
      loadAll();
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setIsSavingScore(false);
    }
  }

  function computeLeaderboard(): LeaderboardEntry[] {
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
      userName: getUserName(userId),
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

  const leaderboard = computeLeaderboard();

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-20" />)}
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!tournament) {
    return (
      <div className="p-6 flex flex-col items-center justify-center py-16 text-muted-foreground">
        <Trophy className="w-12 h-12 mb-3" />
        <p>Tournament not found</p>
        <Link to="/admin/tournaments">
          <Button variant="outline" className="mt-4">Back to Tournaments</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link to="/admin/tournaments" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-3" data-testid="link-back-tournaments">
            <ArrowLeft className="w-4 h-4" />
            Back to Tournaments
          </Link>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <Badge variant={tournament.discipline === "target" ? "default" : "secondary"}>
              {tournament.discipline === "target" ? "Target Shooting" : "Clay Pigeon"}
            </Badge>
            <Badge variant={tournament.status === "active" ? "default" : tournament.status === "completed" ? "secondary" : "outline"}>
              {tournament.status}
            </Badge>
          </div>
          <h1 className="text-2xl font-bold" data-testid="text-tournament-detail-name">{tournament.name}</h1>
          {tournament.description && <p className="text-muted-foreground text-sm mt-1">{tournament.description}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Calendar className="w-5 h-5 text-primary shrink-0" />
            <div><p className="text-xs text-muted-foreground">Date</p><p className="text-sm font-medium">{tournament.date}</p></div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <MapPin className="w-5 h-5 text-primary shrink-0" />
            <div><p className="text-xs text-muted-foreground">Location</p><p className="text-sm font-medium">{tournament.location}</p></div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Users className="w-5 h-5 text-primary shrink-0" />
            <div><p className="text-xs text-muted-foreground">Shooters</p><p className="text-sm font-medium">{participants.length} / {tournament.maxParticipants}</p></div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Target className="w-5 h-5 text-primary shrink-0" />
            <div><p className="text-xs text-muted-foreground">Format</p><p className="text-sm font-medium">{tournament.seriesCount} series &times; {tournament.shotsPerSeries} {tournament.discipline === "target" ? "shots" : "targets"}</p></div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="shooters">
        <TabsList>
          <TabsTrigger value="shooters" data-testid="tab-shooters">Shooters ({participants.length})</TabsTrigger>
          <TabsTrigger value="scores" data-testid="tab-scores">Scores ({results.length})</TabsTrigger>
          <TabsTrigger value="leaderboard" data-testid="tab-leaderboard">Leaderboard</TabsTrigger>
          <TabsTrigger value="gallery" data-testid="tab-gallery">Gallery ({galleryItems.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="shooters" className="mt-4">
          <Card>
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4 pb-3">
              <div>
                <h2 className="font-semibold">Registered Shooters</h2>
                <p className="text-xs text-muted-foreground">Add or remove participants from this tournament</p>
              </div>
              <Button onClick={() => { setSelectedUserId(""); setAddShooterOpen(true); }} disabled={availableUsers.length === 0} data-testid="button-add-shooter">
                <Plus className="w-4 h-4 mr-2" />Add Shooter
              </Button>
            </CardHeader>
            <CardContent>
              {participants.length > 0 ? (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Shooter</TableHead>
                        <TableHead>Registered</TableHead>
                        <TableHead>Series Entered</TableHead>
                        <TableHead>Total Score</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {participants.map((p) => {
                        const pResults = results.filter((r) => r.participantId === p.id);
                        const pTotal = pResults.reduce((sum, r) => sum + r.totalScore, 0);
                        return (
                          <TableRow key={p.id} data-testid={`row-shooter-${p.id}`}>
                            <TableCell className="font-medium">{getUserName(p.userId)}</TableCell>
                            <TableCell className="text-muted-foreground">{new Date(p.registeredAt).toLocaleDateString()}</TableCell>
                            <TableCell>
                              <Badge variant="outline">{pResults.length} / {tournament.seriesCount}</Badge>
                            </TableCell>
                            <TableCell className="font-semibold font-mono">{pTotal > 0 ? pTotal : "-"}</TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-1">
                                <Button size="icon" variant="ghost" onClick={() => openScoreEntry(p.id)} data-testid={`button-enter-score-${p.id}`}>
                                  <Target className="w-4 h-4" />
                                </Button>
                                <Button size="icon" variant="ghost" onClick={() => handleRemoveParticipant(p.id)} data-testid={`button-remove-shooter-${p.id}`}>
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Users className="w-8 h-8 mb-2" />
                  <p className="text-sm">No shooters registered yet</p>
                  <Button variant="outline" className="mt-3" onClick={() => { setSelectedUserId(""); setAddShooterOpen(true); }} disabled={availableUsers.length === 0}>
                    <Plus className="w-4 h-4 mr-2" />Add First Shooter
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="scores" className="mt-4">
          <Card>
            <CardHeader className="pb-3">
              <h2 className="font-semibold">All Scores</h2>
              <p className="text-xs text-muted-foreground">Shot-by-shot results for each series</p>
            </CardHeader>
            <CardContent>
              {results.length > 0 ? (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Shooter</TableHead>
                        <TableHead>Series</TableHead>
                        <TableHead>Shots</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>Average</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {results.map((r) => {
                        let shotArr: number[] = [];
                        try { shotArr = JSON.parse(r.shots); } catch { /* empty */ }
                        return (
                          <TableRow key={r.id} data-testid={`row-score-${r.id}`}>
                            <TableCell className="font-medium">{getUserName(r.userId)}</TableCell>
                            <TableCell><Badge variant="outline">Series {r.series}</Badge></TableCell>
                            <TableCell>
                              {tournament.discipline === "clay" ? (
                                <div className="flex flex-wrap gap-1">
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
                              <span className="text-xs text-muted-foreground font-normal">
                                /{tournament.discipline === "target" ? tournament.shotsPerSeries * 10 : tournament.shotsPerSeries}
                              </span>
                            </TableCell>
                            <TableCell className="font-mono">{r.average.toFixed(2)}</TableCell>
                            <TableCell className="text-right">
                              <Button size="icon" variant="ghost" onClick={() => openScoreEntry(r.participantId, r)} data-testid={`button-edit-score-${r.id}`}>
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
                  <Target className="w-8 h-8 mb-2" />
                  <p className="text-sm">No scores entered yet</p>
                  <p className="text-xs mt-1">Go to the Shooters tab to enter scores for each participant</p>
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
                        <TableHead>Best Series</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>Average</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {leaderboard.map((entry, i) => (
                        <TableRow key={entry.userId} data-testid={`row-leaderboard-${i}`}>
                          <TableCell>
                            {i < 3 ? (
                              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                                i === 0 ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400" :
                                i === 1 ? "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300" :
                                "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400"
                              }`}>{i + 1}</div>
                            ) : (
                              <span className="text-sm text-muted-foreground pl-2">{i + 1}</span>
                            )}
                          </TableCell>
                          <TableCell className="font-medium">{entry.userName}</TableCell>
                          <TableCell className="text-muted-foreground">{entry.seriesCount}</TableCell>
                          <TableCell className="font-mono">{entry.bestSeriesScore}</TableCell>
                          <TableCell className="font-semibold font-mono">{entry.totalScore}</TableCell>
                          <TableCell className="font-mono">{entry.average.toFixed(2)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Award className="w-8 h-8 mb-2" />
                  <p className="text-sm">No results to rank yet</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="gallery" className="mt-4">
          <Card>
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4 pb-3">
              <div>
                <h2 className="font-semibold">Tournament Gallery</h2>
                <p className="text-xs text-muted-foreground">Photos and moments from this tournament</p>
              </div>
              <Button onClick={() => { setGalleryCaption(""); setGalleryFile(null); setGalleryUploadOpen(true); }} data-testid="button-upload-photo">
                <Upload className="w-4 h-4 mr-2" />Upload Photo
              </Button>
            </CardHeader>
            <CardContent>
              {galleryItems.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {galleryItems.map((item) => (
                    <div key={item.id} className="overflow-visible" data-testid={`card-gallery-${item.id}`}>
                      <div className={`relative aspect-[4/3] bg-gradient-to-br ${getPlaceholderGradient(item.id)} rounded-md flex items-center justify-center`}>
                        <Camera className="w-10 h-10 text-white/30" />
                      </div>
                      <div className="pt-2.5 space-y-1.5">
                        <p className="text-sm leading-snug">{item.caption}</p>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                          <div className="flex items-center gap-3">
                            <span className="flex items-center gap-1"><User className="w-3 h-3" />{item.uploadedBy}</span>
                            <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{item.uploadedAt}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="flex items-center gap-1"><Heart className="w-3 h-3" />{item.likes}</span>
                            <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3" />{item.comments}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Camera className="w-8 h-8 mb-2" />
                  <p className="text-sm">No photos yet</p>
                  <p className="text-xs mt-1">Be the first to share a moment from this tournament</p>
                  <Button variant="outline" className="mt-3" onClick={() => { setGalleryCaption(""); setGalleryFile(null); setGalleryUploadOpen(true); }}>
                    <Upload className="w-4 h-4 mr-2" />Upload First Photo
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={galleryUploadOpen} onOpenChange={setGalleryUploadOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Upload Tournament Photo</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Photo</label>
              <div
                className="border-2 border-dashed rounded-md p-6 flex flex-col items-center justify-center cursor-pointer hover-elevate"
                onClick={() => document.getElementById("gallery-file-input")?.click()}
                data-testid="dropzone-photo"
              >
                {galleryFile ? (
                  <div className="flex items-center gap-2">
                    <ImagePlus className="w-5 h-5 text-primary" />
                    <span className="text-sm font-medium">{galleryFile.name}</span>
                    <Button size="icon" variant="ghost" onClick={(e) => { e.stopPropagation(); setGalleryFile(null); }}>
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <>
                    <ImagePlus className="w-8 h-8 text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">Click to select a photo</p>
                    <p className="text-xs text-muted-foreground mt-1">JPG, PNG up to 10MB</p>
                  </>
                )}
              </div>
              <input
                id="gallery-file-input"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setGalleryFile(e.target.files?.[0] || null)}
                data-testid="input-file-photo"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Caption</label>
              <Textarea
                placeholder="Describe this moment..."
                value={galleryCaption}
                onChange={(e) => setGalleryCaption(e.target.value)}
                className="resize-none"
                rows={3}
                data-testid="input-caption"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setGalleryUploadOpen(false)}>Cancel</Button>
              <Button onClick={handleGalleryUpload} disabled={!galleryFile} data-testid="button-confirm-upload">
                <Upload className="w-4 h-4 mr-2" />Upload
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={addShooterOpen} onOpenChange={setAddShooterOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Shooter</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Select Shooter</label>
              <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                <SelectTrigger data-testid="select-add-shooter">
                  <SelectValue placeholder="Choose a shooter" />
                </SelectTrigger>
                <SelectContent>
                  {availableUsers.map((u) => (
                    <SelectItem key={u.id} value={u.id}>{u.fullName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {availableUsers.length === 0 && (
                <p className="text-xs text-muted-foreground mt-1.5">All active users are already registered</p>
              )}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setAddShooterOpen(false)}>Cancel</Button>
              <Button onClick={handleAddShooter} disabled={!selectedUserId || isAddingShooter} data-testid="button-confirm-add-shooter">
                {isAddingShooter && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Add Shooter
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={scoreOpen} onOpenChange={setScoreOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{editingResult ? "Edit Score" : "Enter Score"}</DialogTitle>
            <p className="text-sm text-muted-foreground">
              {getUserName(participants.find((p) => p.id === scoreParticipantId)?.userId || "")}
              {" "}&middot; Series {scoreSeries}
            </p>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Series Number</label>
              <Input
                type="number"
                min={1}
                max={tournament.seriesCount}
                value={scoreSeries}
                onChange={(e) => setScoreSeries(parseInt(e.target.value) || 1)}
                data-testid="input-score-series"
              />
            </div>
            {shots.length > 0 && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-4 mb-2">
                  <label className="text-sm font-medium">
                    {tournament.discipline === "target" ? "Shot Scores (0-10)" : "Targets (click to toggle hit)"}
                  </label>
                  <div className="text-sm text-muted-foreground">
                    Total: <span className="font-semibold text-foreground">{totalScore}</span>
                    {" / "}{tournament.discipline === "target" ? shots.length * 10 : shots.length}
                    {" "}&middot;{" "}Avg: <span className="font-semibold text-foreground">{average.toFixed(2)}</span>
                  </div>
                </div>
                {tournament.discipline === "target" ? (
                  <div className="grid grid-cols-5 gap-2">
                    {shots.map((s, i) => (
                      <div key={i}>
                        <label className="text-xs text-muted-foreground mb-1 block">Shot {i + 1}</label>
                        <Input
                          type="number"
                          min={0}
                          max={10}
                          value={s}
                          onChange={(e) => updateShot(i, e.target.value)}
                          className="text-center font-mono"
                          data-testid={`input-shot-${i}`}
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-1.5" data-testid="clay-pigeon-grid">
                    {shots.map((s, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          const newShots = [...shots];
                          newShots[i] = newShots[i] === 1 ? 0 : 1;
                          setShots(newShots);
                        }}
                        className={`w-8 h-8 rounded-full border-2 transition-colors ${
                          s === 1
                            ? "bg-emerald-500 border-emerald-500 dark:bg-emerald-500 dark:border-emerald-500"
                            : "bg-muted/40 border-muted-foreground/20 dark:bg-muted/30 dark:border-muted-foreground/15"
                        }`}
                        title={`Target ${i + 1}: ${s === 1 ? "Hit" : "Miss"}`}
                        data-testid={`input-shot-${i}`}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setScoreOpen(false)}>Cancel</Button>
              <Button onClick={handleSaveScore} disabled={isSavingScore} data-testid="button-save-score">
                {isSavingScore && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                {editingResult ? "Update Score" : "Save Score"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
