import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
  Trash2,
  Lock,
  Plus,
  ChevronLeft,
  ChevronRight,
  Library,
  Search,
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

interface JournalEntry {
  id: string;
  date: Date;
  title: string;
  content: string;
  mood: string;
  tags: string[];
  isLocked: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const JournalInterface = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [currentEntry, setCurrentEntry] = useState<JournalEntry | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showLibrary, setShowLibrary] = useState(false);
  const [readingEntry, setReadingEntry] = useState<JournalEntry | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    mood: "",
    tags: [] as string[],
  });

  // Load entries on mount
  useEffect(() => {
    const savedEntries = localStorage.getItem("journalEntries");
    if (savedEntries) {
      const parsed = JSON.parse(savedEntries).map(
        (entry: Partial<JournalEntry>) => ({
          ...entry,
          date: new Date(entry.date),
          createdAt: new Date(entry.createdAt),
          updatedAt: new Date(entry.updatedAt),
        })
      );
      setEntries(parsed);
    }
  }, []);

  // Find entry for selected date
  useEffect(() => {
    const entryForDate = entries.find((entry) =>
      isSameDay(entry.date, selectedDate)
    );
    setCurrentEntry(entryForDate || null);

    if (entryForDate) {
      setFormData({
        title: entryForDate.title,
        content: entryForDate.content,
        mood: entryForDate.mood,
        tags: entryForDate.tags,
      });
      setIsEditing(false);
    } else {
      setFormData({ title: "", content: "", mood: "", tags: [] });
      setIsEditing(true);
    }
  }, [selectedDate, entries]);

  const saveEntry = () => {
    if (!canEdit() && currentEntry) {
      toast({
        title: "Cannot edit this entry",
        description:
          "Journal entries can only be edited within 36 hours of creation.",
        variant: "destructive",
      });
      return;
    }

    const entryData: JournalEntry = {
      id: currentEntry?.id || Date.now().toString(),
      date: selectedDate,
      title: formData.title || `${format(selectedDate, "MMMM dd, yyyy")} Entry`,
      content: formData.content,
      mood: formData.mood,
      tags: formData.tags,
      isLocked: false, // Will be determined by canEdit function
      createdAt: currentEntry?.createdAt || new Date(),
      updatedAt: new Date(),
    };

    const updatedEntries = currentEntry
      ? entries.map((e) => (e.id === currentEntry.id ? entryData : e))
      : [...entries, entryData];

    setEntries(updatedEntries);
    localStorage.setItem("journalEntries", JSON.stringify(updatedEntries));

    toast({
      title: currentEntry ? "Entry updated" : "Entry saved",
      description: "Your thoughts have been safely recorded.",
    });

    setIsEditing(false);
  };

  const deleteEntry = () => {
    if (!currentEntry) return;

    const updatedEntries = entries.filter((e) => e.id !== currentEntry.id);
    setEntries(updatedEntries);
    localStorage.setItem("journalEntries", JSON.stringify(updatedEntries));

    toast({
      title: "Entry deleted",
      description: "The journal entry has been removed.",
    });
  };

  const canEdit = () => {
    if (!currentEntry) return true;
    const now = new Date();
    const entryDate = new Date(currentEntry.date);
    const hoursDiff = (now.getTime() - entryDate.getTime()) / (1000 * 60 * 60);
    return hoursDiff <= 36; // Allow editing within 36 hours
  };

  const filteredEntries = entries.filter(
    (entry) =>
      entry.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.tags.some((tag) =>
        tag.toLowerCase().includes(searchQuery.toLowerCase())
      )
  );

  const journalingStreak = () => {
    const sortedEntries = [...entries].sort(
      (a, b) => b.date.getTime() - a.date.getTime()
    );
    let streak = 0;
    let currentDate = new Date();

    for (const entry of sortedEntries) {
      if (
        isSameDay(entry.date, currentDate) ||
        isSameDay(entry.date, new Date(currentDate.getTime() - 86400000))
      ) {
        streak++;
        currentDate = new Date(currentDate.getTime() - 86400000);
      } else {
        break;
      }
    }

    return streak;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-card/50">
      {/* Header */}
      <header className="p-4 border-b border-border/50 bg-card/30 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/dashboard")}
              className="text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-accent to-therapeutic flex items-center justify-center">
                <BookOpen className="h-4 w-4 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-semibold">Daily Journal</h1>
                <p className="text-xs text-muted-foreground">
                  Your mindful writing space
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3 text-sm text-muted-foreground">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/journal-library")}
              className="text-muted-foreground hover:text-foreground"
            >
              <Library className="h-4 w-4 mr-2" />
              Library
            </Button>
            <span>
              <span className="font-medium text-accent">
                {journalingStreak()}
              </span>{" "}
              day streak
            </span>
            <span>
              <span className="font-medium text-primary">{entries.length}</span>{" "}
              entries
            </span>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto p-6">
        {/* Date Navigation */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedDate(subDays(selectedDate, 1))}
              className="text-muted-foreground hover:text-foreground"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>

            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="border-border/50 bg-card/50"
                >
                  <CalendarIcon className="h-4 w-4 mr-2" />
                  {format(selectedDate, "MMMM dd, yyyy")}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={(date) => date && setSelectedDate(date)}
                  // Disable future dates
                  disabled={(date) => startOfDay(date) > startOfDay(new Date())}
                  className={cn("p-3 pointer-events-auto")}
                  // Highlight dates with journal entries
                  modifiers={{
                    hasEntry: entries.map((e) => startOfDay(e.date)),
                  }}
                  modifiersStyles={{
                    hasEntry: {
                      backgroundColor: "hsl(var(--primary))",
                      color: "hsl(var(--primary-foreground))",
                      borderRadius: "50%",
                    },
                  }}
                />
              </PopoverContent>
            </Popover>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedDate(addDays(selectedDate, 1))}
              className="text-muted-foreground hover:text-foreground"
              disabled={
                isSameDay(selectedDate, new Date()) ||
                isAfter(selectedDate, new Date())
              }
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex items-center space-x-2">
            {currentEntry && canEdit() && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsEditing(!isEditing)}
                  className="text-muted-foreground hover:text-accent"
                >
                  {isEditing ? "View" : "Edit"}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={deleteEntry}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Main Journal Card */}
        <Card className="card-mindful">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl">
                  {format(selectedDate, "EEEE, MMMM dd")}
                </CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  {currentEntry ? "Your journal entry" : "No entry yet"}
                  {currentEntry?.isLocked && " • Locked after day ended"}
                </p>
              </div>
              {!canEdit() && <Lock className="h-5 w-5 text-muted-foreground" />}
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {isEditing && canEdit() ? (
              <>
                {/* Title Input */}
                <div className="space-y-2">
                  <Input
                    value={formData.title}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        title: e.target.value,
                      }))
                    }
                    placeholder="Optional title for today's entry..."
                    className="bg-input/30 border-border/50 focus:border-accent text-lg font-medium placeholder:text-muted-foreground/60"
                  />
                </div>

                {/* Content */}
                <div className="space-y-2">
                  <Textarea
                    value={formData.content}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        content: e.target.value,
                      }))
                    }
                    placeholder="How was your day? Write about your thoughts, feelings, experiences... This is your safe space to reflect."
                    className="min-h-[320px] bg-input/30 border-border/50 focus:border-accent resize-none text-base leading-relaxed placeholder:text-muted-foreground/60"
                  />
                  <p className="text-xs text-muted-foreground text-right">
                    {formData.content.length} characters
                  </p>
                </div>

                {/* Mood Selection */}
                <div className="space-y-3">
                  <label className="text-sm font-medium">
                    How are you feeling today?
                  </label>
                  <Select
                    value={formData.mood}
                    onValueChange={(value) =>
                      setFormData((prev) => ({ ...prev, mood: value }))
                    }
                  >
                    <SelectTrigger className="bg-input/30 border-border/50 focus:border-accent">
                      <SelectValue placeholder="Select your overall mood..." />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      <SelectItem value="excellent">
                        😊 Excellent - Feeling great!
                      </SelectItem>
                      <SelectItem value="good">
                        🙂 Good - Pretty positive day
                      </SelectItem>
                      <SelectItem value="neutral">
                        😐 Neutral - Just okay
                      </SelectItem>
                      <SelectItem value="difficult">
                        😔 Difficult - Having a tough time
                      </SelectItem>
                      <SelectItem value="struggling">
                        😞 Struggling - Really hard day
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-between pt-4">
                  <Button
                    variant="ghost"
                    onClick={() => setIsEditing(false)}
                    className="text-muted-foreground"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={saveEntry}
                    disabled={!formData.content.trim()}
                    className="btn-mindful px-8"
                  >
                    {currentEntry ? "Update Entry" : "Save Entry"}
                  </Button>
                </div>
              </>
            ) : currentEntry ? (
              <>
                {/* Display Mode */}
                <div className="space-y-6">
                  {currentEntry.title && (
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">
                        {currentEntry.title}
                      </h3>
                    </div>
                  )}

                  <div className="prose prose-gray max-w-none">
                    <p className="text-base leading-relaxed whitespace-pre-wrap text-foreground">
                      {currentEntry.content}
                    </p>
                  </div>

                  {currentEntry.mood && (
                    <div className="flex items-center space-x-2 p-3 bg-card/50 rounded-lg">
                      <span className="text-sm text-muted-foreground">
                        Mood:
                      </span>
                      <span className="text-sm font-medium capitalize text-accent">
                        {currentEntry.mood}
                      </span>
                    </div>
                  )}

                  <div className="text-xs text-muted-foreground pt-4 border-t border-border/30 space-y-1">
                    <p>Written on {format(currentEntry.createdAt, "PPp")}</p>
                    {currentEntry.updatedAt.getTime() !==
                      currentEntry.createdAt.getTime() && (
                      <p>
                        Last updated {format(currentEntry.updatedAt, "PPp")}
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
                  <Plus className="h-4 w-4 mr-2" />
                  Write Entry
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
