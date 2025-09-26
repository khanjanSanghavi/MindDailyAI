// frontend/src/components/journal/JournalInterface.tsx
import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  ArrowLeft,
  Calendar as CalendarIcon,
  BookOpen,
  Plus,
  ChevronLeft,
  ChevronRight,
  Library,
  Edit,
} from "lucide-react";
import {
  format,
  isSameDay,
  isAfter,
  startOfDay,
  addDays,
  subDays,
} from "date-fns";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

/**
 * NOTES:
 * - API_URL should match your FastAPI router prefix.
 * - JWT token is expected at localStorage["accessToken"] (adjust if you use a different key).
 */
const API_URL = "http://localhost:8000/api/journals";

interface JournalEntry {
  id: number;
  date: string; // yyyy-mm-dd
  title: string;
  content: string;
  mood: string | null;
  tags: string[];
  is_locked: boolean;
  created_at: string;
  updated_at: string;
}

/* ----------------------------- API helpers ----------------------------- */

const fetchJournalByDate = async (
  token: string,
  entryDate: Date
): Promise<JournalEntry | null> => {
  const url = `${API_URL}?date=${format(entryDate, "yyyy-MM-dd")}`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (res.status === 404) return null;
  if (!res.ok) {
    // surface server message if present
    const text = await safeParseText(res);
    throw new Error(text || `Failed to fetch journal entry (${res.status})`);
  }

  const data = await res.json();
  // backend returns list when using ?date= — return first element or null
  if (Array.isArray(data)) return data.length > 0 ? data[0] : null;
  return data as JournalEntry;
};

const createJournal = async (
  token: string,
  entry: Omit<JournalEntry, "id" | "created_at" | "updated_at" | "is_locked">
) => {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(entry),
  });

  if (!res.ok) {
    const text = await safeParseText(res);
    throw new Error(text || `Failed to create journal (${res.status})`);
  }
  return await res.json();
};

const updateJournal = async (
  token: string,
  entryId: number,
  entry: Partial<JournalEntry>
) => {
  const res = await fetch(`${API_URL}/${entryId}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(entry),
  });

  if (!res.ok) {
    const text = await safeParseText(res);
    throw new Error(text || `Failed to update journal (${res.status})`);
  }
  return await res.json();
};

const fetchStreak = async (token: string): Promise<number> => {
  const res = await fetch(`${API_URL}/streak`, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  // If the server cannot process or returns unexpected shape, fall back to 0
  if (!res.ok) {
    // if server returned 401/422/etc, do not throw a hard error — return 0 so UI still loads
    console.warn("streak endpoint returned non-ok:", res.status);
    return 0;
  }

  try {
    const json = await res.json();
    // support either numeric direct response or { streak: number }
    if (typeof json === "number") return json;
    if (json && typeof json.streak === "number") return json.streak;
    return 0;
  } catch (e) {
    console.warn("failed to parse streak body", e);
    return 0;
  }
};

/* helper to get server error body safely */
async function safeParseText(res: Response) {
  try {
    const contentType = res.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      const j = await res.json();
      // fastapi often has {"detail": "..."} or validation errors
      if (j.detail) {
        if (typeof j.detail === "string") return j.detail;
        // validation error may be object/list
        return JSON.stringify(j.detail);
      }
      return JSON.stringify(j);
    }
    return await res.text();
  } catch (e) {
    return null;
  }
}

/* --------------------------- React component --------------------------- */

const JournalInterface = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const token = localStorage.getItem("accessToken");

  const [date, setDate] = useState<Date>(startOfDay(new Date()));
  const [currentEntry, setCurrentEntry] = useState<JournalEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formTitle, setFormTitle] = useState("");
  const [formContent, setFormContent] = useState("");
  const [formMood, setFormMood] = useState<string | null>(null);
  const [isLocked, setIsLocked] = useState(false);
  const [streak, setStreak] = useState(0);

  const isToday = isSameDay(date, new Date());
  const canEdit = !isLocked && isToday;

  useEffect(() => {
    // redirect to login if no token (but don't keep looping)
    if (!token) {
      if (window.location.pathname !== "/login")
        navigate("/login", { replace: true });
      return;
    }

    let mounted = true;
    const loadData = async () => {
      setLoading(true);
      try {
        const dateFromUrl = searchParams.get("date");
        const entryDate = dateFromUrl
          ? new Date(dateFromUrl as string)
          : new Date();
        // keep date normalized (start of day)
        const normalized = startOfDay(entryDate);
        if (mounted) setDate(normalized);

        // fetch entry for date
        let entry: JournalEntry | null = null;
        try {
          entry = await fetchJournalByDate(token, normalized);
        } catch (err: any) {
          // server might return 404 or other; log and continue
          console.warn("fetchJournalByDate failed:", err?.message || err);
          entry = null;
        }

        if (!mounted) return;

        if (entry) {
          setCurrentEntry(entry);
          setFormTitle(entry.title || "");
          setFormContent(entry.content || "");
          setFormMood(entry.mood ?? null);
          setIsLocked(Boolean(entry.is_locked));
          if (searchParams.get("edit") === "true" && !entry.is_locked)
            setIsEditing(true);
        } else {
          // no entry found → prepare empty form (auto edit only for today)
          setCurrentEntry(null);
          setFormTitle("");
          setFormContent("");
          setFormMood(null);
          setIsLocked(false);
          setIsEditing(isSameDay(normalized, startOfDay(new Date())));
        }

        // fetch streak — make this robust: if it fails, don't break page load
        try {
          const s = await fetchStreak(token);
          if (mounted) setStreak(s);
        } catch (err) {
          console.warn("fetchStreak error:", err);
          if (mounted) setStreak(0);
        }
      } catch (err) {
        console.error("loadData root error:", err);
        toast({
          title: "Error",
          description: "Could not load journal entry.",
          variant: "destructive",
        });
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadData();
    return () => {
      mounted = false;
    };
    // only re-run if search params or token changes (date changes are driven by search param)
  }, [searchParams, token, navigate, toast]);

  const handleSave = async () => {
    if (!token) {
      toast({
        title: "Not authenticated",
        description: "Please sign in.",
        variant: "destructive",
      });
      return;
    }

    const entryData = {
      title: formTitle || `No title`,
      content: formContent,
      date: format(date, "yyyy-MM-dd"),
      mood: formMood,
      tags: [],
    };

    try {
      if (currentEntry) {
        // update
        const updated = await updateJournal(token, currentEntry.id, entryData);
        setCurrentEntry(updated);
        toast({ title: "Saved", description: "Entry updated." });
      } else {
        const created = await createJournal(token, entryData);
        setCurrentEntry(created);
        toast({ title: "Saved", description: "Entry created." });
      }

      // update streak but don't fail the save if streak endpoint has issues
      try {
        const s = await fetchStreak(token);
        setStreak(s);
      } catch (err) {
        console.warn("streak update failed:", err);
      }

      setIsEditing(false);
    } catch (err: any) {
      console.error("Failed to save journal:", err);
      toast({
        title: "Save failed",
        description: err?.message || "Failed to save entry - see console.",
        variant: "destructive",
      });
    }
  };

  const handleDateChange = (newDate: Date | undefined) => {
    if (!newDate) return;
    // push new date into URL; our effect will pick it up
    if (!isSameDay(date, newDate)) {
      navigate(`/journal?date=${format(newDate, "yyyy-MM-dd")}`);
    }
  };

  const handleBack = () => {
    // Scenario 1: Currently in EDIT mode. We should switch to VIEW mode.
    if (isEditing) {
      setIsEditing(false);
    }
    // Scenario 2: Currently in VIEW mode (currentEntry exists, isEditing is false).
    // We should navigate to the Journal Library.
    else if (currentEntry) {
      navigate("/dashboard"); // ✅ This is usually the expected destination.
    }
    // Scenario 3: Not viewing an entry (e.g., you came from the Library and clicked 'back').
    // This is the true exit point.
    else {
      navigate("/dashboard"); // ✅ Navigate to the main dashboard/home page.
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-xl text-muted-foreground">Loading entry...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-4 md:p-8">
      <div className="container mx-auto max-w-4xl">
        <div className="flex justify-between items-center mb-6">
          <Button variant="ghost" size="icon" onClick={handleBack}>
            <ArrowLeft className="h-5 w-5" />
          </Button>

          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleDateChange(subDays(date, 1))}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>

            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn(
                    "w-[240px] justify-start text-left font-normal",
                    !date && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, "PPP") : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={handleDateChange}
                  disabled={(d) => isAfter(d, new Date())}
                  initialFocus
                />
              </PopoverContent>
            </Popover>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleDateChange(addDays(date, 1))}
              disabled={isSameDay(date, startOfDay(new Date()))}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          <Button
            variant="ghost"
            onClick={() => navigate("/journal-library")}
            className="flex items-center space-x-2"
          >
            <Library className="h-4 w-4" />
            <span className="hidden sm:inline">Library</span>
          </Button>
        </div>

        <Card className="bg-card border-border/50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl">
                  {format(date, "EEEE, MMMM dd")}
                </CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  {currentEntry ? "Your journal entry" : "No entry yet"}
                  {isLocked && " • Locked after day ended"}
                </p>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-6">
            {isEditing ? (
              <div className="space-y-4">
                <div>
                  <CardTitle className="mb-2">Title</CardTitle>
                  <Input
                    placeholder="Give your entry a title..."
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                  />
                </div>

                <div>
                  <CardTitle className="mb-2">Content</CardTitle>
                  <Textarea
                    placeholder="What's on your mind today?"
                    value={formContent}
                    onChange={(e) => setFormContent(e.target.value)}
                    className="min-h-[250px]"
                  />
                </div>

                <div>
                  <CardTitle className="mb-2">Mood</CardTitle>
                  <Select
                    value={formMood || ""}
                    onValueChange={(v) => setFormMood(v || null)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="How are you feeling?" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="happy">Happy</SelectItem>
                      <SelectItem value="sad">Sad</SelectItem>
                      <SelectItem value="neutral">Neutral</SelectItem>
                      <SelectItem value="excited">Excited</SelectItem>
                      <SelectItem value="calm">Calm</SelectItem>
                      <SelectItem value="anxious">Anxious</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={handleBack}>
                    Cancel
                  </Button>
                  <Button onClick={handleSave} disabled={!formContent.trim()}>
                    Save Entry
                  </Button>
                </div>
              </div>
            ) : currentEntry ? (
              <>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-2xl font-bold">{currentEntry.title}</h2>
                  {canEdit && (
                    <Button
                      variant="outline"
                      onClick={() => setIsEditing(true)}
                    >
                      <Edit className="h-4 w-4 mr-2" /> Edit
                    </Button>
                  )}
                </div>

                <div className="space-y-4">
                  <p className="whitespace-pre-wrap text-muted-foreground">
                    {currentEntry.content}
                  </p>

                  {currentEntry.mood && (
                    <div className="mt-4 text-sm text-muted-foreground flex items-center">
                      Mood:{" "}
                      <span className="ml-2 px-2 py-1 bg-secondary rounded-full">
                        {currentEntry.mood}
                      </span>
                    </div>
                  )}

                  <div className="text-xs text-muted-foreground pt-4 border-t border-border/30 space-y-1">
                    <p>
                      Written on{" "}
                      {format(new Date(currentEntry.created_at), "PPp")}
                    </p>
                    {new Date(currentEntry.updated_at).getTime() !==
                      new Date(currentEntry.created_at).getTime() && (
                      <p>
                        Last updated{" "}
                        {format(new Date(currentEntry.updated_at), "PPp")}
                      </p>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-16">
                <BookOpen className="h-16 w-16 mx-auto text-muted-foreground/30 mb-6" />
                <h3 className="text-lg font-medium mb-2">
                  Start writing for today
                </h3>
                <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
                  Take a moment to reflect on your day. Your thoughts and
                  feelings matter.
                </p>
                <Button
                  onClick={() => setIsEditing(true)}
                  className="btn-mindful px-8"
                >
                  <Plus className="h-4 w-4 mr-2" /> Write Entry
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default JournalInterface;
