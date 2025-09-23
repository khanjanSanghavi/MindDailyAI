import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import {
  ArrowLeft,
  BookOpen,
  Search,
  Calendar as CalendarIcon,
  Edit,
  Trash2,
  Plus,
  Clock,
  Lock,
} from "lucide-react";
import { format, isSameDay } from "date-fns";
import { useToast } from "@/hooks/use-toast";

// ✅ API helpers for the new backend endpoints
const API_URL = "http://localhost:8000/api/journals";

interface JournalEntry {
  id: number;
  date: string; // Changed to string to match JSON serialization
  title: string;
  content: string;
  mood: string | null;
  tags: string[];
  is_locked: boolean;
  created_at: string;
  updated_at: string;
}

const fetchJournals = async (token: string): Promise<JournalEntry[]> => {
  const response = await fetch(API_URL, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });
  if (!response.ok) {
    throw new Error("Failed to fetch journals");
  }
  const data = await response.json();
  return data;
};

const deleteJournal = async (token: string, journalId: number) => {
  const response = await fetch(`${API_URL}/${journalId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });
  if (!response.ok) {
    throw new Error("Failed to delete journal entry");
  }
};

const fetchStreak = async (token: string): Promise<number> => {
  const response = await fetch(`${API_URL}/streak`, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });
  if (!response.ok) {
    throw new Error("Failed to fetch streak");
  }
  const data = await response.json();
  return data;
};

const JournalLibrary = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const token = localStorage.getItem("accessToken");

  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [streak, setStreak] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);
  const [deleteDialog, setDeleteDialog] = useState<JournalEntry | null>(null);

  useEffect(() => {
    if (!token) {
      if (window.location.pathname !== "/login")
        navigate("/login", { replace: true });
      return;
    }

    const loadData = async () => {
      try {
        const [journalData, streakData] = await Promise.all([
          fetchJournals(token),
          fetchStreak(token),
        ]);
        setEntries(journalData);
        setStreak(streakData);
      } catch (error) {
        console.error("Failed to load data:", error);
        toast({
          title: "Error",
          description: "Could not load journal entries or streak.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [token, navigate, toast]);

  const filteredEntries = entries.filter(
    (entry) =>
      entry.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = async (entryToDelete: JournalEntry) => {
    if (!token) return;
    try {
      await deleteJournal(token, entryToDelete.id);
      setEntries(entries.filter((entry) => entry.id !== entryToDelete.id));
      setDeleteDialog(null); // Close the dialog
      toast({
        title: "Success",
        description: `Journal entry "${entryToDelete.title}" deleted.`,
      });
    } catch (error) {
      console.error("Failed to delete journal:", error);
      toast({
        title: "Error",
        description: "Failed to delete journal entry.",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-xl text-muted-foreground">
          Loading journal library...
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-background text-foreground p-4 md:p-8">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center mb-6">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/journal")}
              className="mr-2"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-2xl font-bold flex-grow">Journal Library</h1>
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <BookOpen className="h-4 w-4" />
              <span>{entries.length} Entries</span>
              <div className="h-4 w-px bg-border mx-2" />
              <Clock className="h-4 w-4" />
              <span>{streak} Day Streak</span>
            </div>
          </div>

          <div className="mb-6 flex items-center space-x-2">
            <div className="relative flex-grow">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search by title or content..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-4 py-2 rounded-lg"
              />
            </div>
            <Button
              className="px-6 rounded-lg btn-mindful"
              onClick={() => navigate("/journal")}
            >
              <Plus className="h-4 w-4 mr-2" />
              New Entry
            </Button>
          </div>

          <div className="space-y-4">
            {filteredEntries.length > 0 ? (
              filteredEntries.map((entry) => (
                <Card
                  key={entry.id}
                  className="bg-card border-border/50 transition-all hover:bg-card/70 cursor-pointer"
                  onClick={() => setSelectedEntry(entry)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-grow">
                        <div className="flex items-center text-sm text-muted-foreground">
                          <CalendarIcon className="h-4 w-4 mr-2" />
                          <span>
                            {format(new Date(entry.date), "MMMM dd, yyyy")}
                          </span>
                        </div>
                        <h2 className="text-lg font-semibold mt-2">
                          {entry.title}
                        </h2>
                      </div>
                      {entry.is_locked && (
                        <div className="flex items-center text-muted-foreground ml-4">
                          <Lock className="h-4 w-4" />
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="text-center py-16 text-muted-foreground">
                <BookOpen className="h-16 w-16 mx-auto mb-6" />
                <p className="text-lg font-medium">No journal entries found.</p>
                <p className="text-sm">
                  Start writing your thoughts to see them here!
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* View/Edit/Delete Dialog */}
      <Dialog
        open={!!selectedEntry}
        onOpenChange={() => setSelectedEntry(null)}
      >
        <DialogContent className="bg-card border-border/50">
          {selectedEntry && (
            <>
              <DialogHeader>
                <div className="flex items-center text-sm text-muted-foreground mb-2">
                  <CalendarIcon className="h-4 w-4 mr-2" />
                  <span>
                    {format(new Date(selectedEntry.date), "MMMM dd, yyyy")}
                  </span>
                </div>
                <DialogTitle className="text-2xl font-bold">
                  {selectedEntry.title}
                </DialogTitle>
              </DialogHeader>
              <div className="overflow-y-auto max-h-[70vh] p-1">
                <p className="text-muted-foreground whitespace-pre-wrap">
                  {selectedEntry.content}
                </p>
                {selectedEntry.tags && selectedEntry.tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2 text-sm text-muted-foreground">
                    {selectedEntry.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-1 bg-secondary rounded-full"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
                {selectedEntry.mood && (
                  <div className="mt-4 text-sm text-muted-foreground flex items-center">
                    Mood:{" "}
                    <span className="ml-2 px-2 py-1 bg-secondary rounded-full">
                      {selectedEntry.mood}
                    </span>
                  </div>
                )}
                <div className="text-xs text-muted-foreground pt-4 border-t border-border/30 mt-4">
                  <p>
                    Written on{" "}
                    {format(new Date(selectedEntry.created_at), "PPp")}
                  </p>
                  {new Date(selectedEntry.updated_at).getTime() !==
                    new Date(selectedEntry.created_at).getTime() && (
                    <p>
                      Last updated{" "}
                      {format(new Date(selectedEntry.updated_at), "PPp")}
                    </p>
                  )}
                </div>
              </div>
              <DialogFooter>
                <div className="flex justify-between items-center w-full mt-4">
                  {selectedEntry.is_locked ? (
                    <div className="flex items-center text-muted-foreground">
                      <Lock className="h-4 w-4 mr-2" />
                      <span>Entry is locked.</span>
                    </div>
                  ) : (
                    <>
                      <Button
                        variant="ghost"
                        onClick={() => {
                          setSelectedEntry(null);
                          navigate(
                            `/journal?date=${selectedEntry.date}&edit=true`
                          );
                        }}
                        className="text-muted-foreground hover:bg-muted"
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={() => {
                          setDeleteDialog(selectedEntry);
                          setSelectedEntry(null); // Close the view dialog
                        }}
                        className="text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </Button>
                    </>
                  )}
                </div>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={!!deleteDialog}
        onOpenChange={() => setDeleteDialog(null)}
      >
        <AlertDialogContent className="bg-card border-border/50">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Journal Entry</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deleteDialog?.title}"? This
              action cannot be undone and will permanently remove your journal
              entry from{" "}
              {deleteDialog &&
                format(new Date(deleteDialog.date), "MMMM dd, yyyy")}
              .
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteDialog && handleDelete(deleteDialog)}
              className="bg-destructive hover:bg-destructive/90"
            >
              Delete Entry
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default JournalLibrary;
