import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Camera, Upload, ImagePlus, X, Heart, MessageSquare, Calendar, User, Filter } from "lucide-react";

interface GalleryItem {
  id: string;
  fileName: string;
  caption: string;
  tournament: string;
  uploadedBy: string;
  uploadedAt: string;
  likes: number;
  comments: number;
}

const sampleGallery: GalleryItem[] = [
  { id: "g1", fileName: "championship_winner.jpg", caption: "Spring Championship 2026 winner taking the final shot", tournament: "Spring Championship 2026", uploadedBy: "John Doe", uploadedAt: "2026-01-15", likes: 12, comments: 3 },
  { id: "g2", fileName: "clay_pigeon_action.jpg", caption: "Clay pigeon mid-flight during the Open qualifier", tournament: "Clay Pigeon Open", uploadedBy: "Alice Smith", uploadedAt: "2026-01-20", likes: 8, comments: 1 },
  { id: "g3", fileName: "team_photo.jpg", caption: "All participants at the Summer Invitational", tournament: "Summer Invitational", uploadedBy: "Bob Wilson", uploadedAt: "2026-02-01", likes: 24, comments: 7 },
  { id: "g4", fileName: "range_morning.jpg", caption: "Early morning at the range before the competition starts", tournament: "Spring Championship 2026", uploadedBy: "Jane Doe", uploadedAt: "2026-02-05", likes: 15, comments: 2 },
  { id: "g5", fileName: "awards_ceremony.jpg", caption: "Awards ceremony for the top three shooters", tournament: "Fall Classic", uploadedBy: "Alice Smith", uploadedAt: "2026-02-08", likes: 31, comments: 5 },
  { id: "g6", fileName: "target_closeup.jpg", caption: "Perfect 100 score target sheet - what a round!", tournament: "Spring Championship 2026", uploadedBy: "John Doe", uploadedAt: "2026-02-10", likes: 19, comments: 4 },
];

const tournaments = ["All Tournaments", "Spring Championship 2026", "Clay Pigeon Open", "Summer Invitational", "Fall Classic"];

export default function Gallery() {
  const { toast } = useToast();
  const [uploadOpen, setUploadOpen] = useState(false);
  const [filterTournament, setFilterTournament] = useState("All Tournaments");
  const [caption, setCaption] = useState("");
  const [selectedTournament, setSelectedTournament] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const filtered = filterTournament === "All Tournaments"
    ? sampleGallery
    : sampleGallery.filter((g) => g.tournament === filterTournament);

  function handleUpload() {
    toast({ title: "Upload queued", description: "Your photo will appear once reviewed by an admin." });
    setUploadOpen(false);
    setCaption("");
    setSelectedTournament("");
    setSelectedFile(null);
  }

  function getPlaceholderGradient(id: string) {
    const gradients = [
      "from-emerald-800/60 to-teal-900/80",
      "from-sky-800/60 to-blue-900/80",
      "from-emerald-800/60 to-green-900/80",
      "from-violet-800/60 to-purple-900/80",
      "from-rose-800/60 to-pink-900/80",
      "from-slate-700/60 to-gray-900/80",
    ];
    const idx = parseInt(id.replace("g", "")) - 1;
    return gradients[idx % gradients.length];
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-gallery-title">Tournament Gallery</h1>
          <p className="text-muted-foreground text-sm mt-1">Share and browse memorable moments from tournaments</p>
        </div>
        <Button onClick={() => setUploadOpen(true)} data-testid="button-upload-photo">
          <Upload className="w-4 h-4 mr-2" />
          Upload Photo
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Filter className="w-4 h-4 text-muted-foreground" />
        <Select value={filterTournament} onValueChange={setFilterTournament}>
          <SelectTrigger className="w-[220px]" data-testid="select-gallery-filter">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {tournaments.map((t) => (
              <SelectItem key={t} value={t}>{t}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="text-sm text-muted-foreground">{filtered.length} photo{filtered.length !== 1 ? "s" : ""}</span>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => (
            <Card key={item.id} className="overflow-visible group" data-testid={`card-gallery-${item.id}`}>
              <div className={`relative aspect-[4/3] bg-gradient-to-br ${getPlaceholderGradient(item.id)} rounded-t-md flex items-center justify-center`}>
                <Camera className="w-10 h-10 text-white/30" />
                <Badge variant="secondary" className="absolute top-2 right-2 text-xs">{item.tournament}</Badge>
              </div>
              <CardContent className="p-4 space-y-2">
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
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
          <Camera className="w-12 h-12 mb-3" />
          <p className="font-medium">No photos yet</p>
          <p className="text-sm mt-1">Be the first to share a moment from this tournament</p>
        </div>
      )}

      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Upload Tournament Photo</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Tournament</label>
              <Select value={selectedTournament} onValueChange={setSelectedTournament}>
                <SelectTrigger data-testid="select-upload-tournament">
                  <SelectValue placeholder="Select tournament" />
                </SelectTrigger>
                <SelectContent>
                  {tournaments.filter((t) => t !== "All Tournaments").map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Photo</label>
              <div
                className="border-2 border-dashed rounded-md p-6 flex flex-col items-center justify-center cursor-pointer hover-elevate"
                onClick={() => document.getElementById("file-input")?.click()}
                data-testid="dropzone-photo"
              >
                {selectedFile ? (
                  <div className="flex items-center gap-2">
                    <ImagePlus className="w-5 h-5 text-primary" />
                    <span className="text-sm font-medium">{selectedFile.name}</span>
                    <Button size="icon" variant="ghost" onClick={(e) => { e.stopPropagation(); setSelectedFile(null); }}>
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
                id="file-input"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                data-testid="input-file-photo"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Caption</label>
              <Textarea
                placeholder="Describe this moment..."
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                className="resize-none"
                rows={3}
                data-testid="input-caption"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setUploadOpen(false)}>Cancel</Button>
              <Button onClick={handleUpload} disabled={!selectedTournament || !selectedFile} data-testid="button-confirm-upload">
                <Upload className="w-4 h-4 mr-2" />
                Upload
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
