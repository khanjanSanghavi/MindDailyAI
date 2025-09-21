import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from '@/components/ui/alert-dialog';
import { ArrowLeft, BookOpen, Search, Calendar as CalendarIcon, Edit, Trash2, Plus, Clock, Lock } from 'lucide-react';
import { format, isSameDay } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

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

const JournalLibrary = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [readingEntry, setReadingEntry] = useState<JournalEntry | null>(null);
  const [deleteDialog, setDeleteDialog] = useState<JournalEntry | null>(null);

  // Load entries on mount
  useEffect(() => {
    const savedEntries = localStorage.getItem('journalEntries');
    if (savedEntries) {
      const parsed = JSON.parse(savedEntries).map((entry: Omit<JournalEntry, 'date' | 'createdAt' | 'updatedAt'> & { date: string; createdAt: string; updatedAt: string }) => ({
        ...entry,
        date: new Date(entry.date),
        createdAt: new Date(entry.createdAt),
        updatedAt: new Date(entry.updatedAt)
      }));
      setEntries(parsed);
    }
  }, []);

  const canEdit = (entry: JournalEntry) => {
    const now = new Date();
    const entryDate = new Date(entry.createdAt);
    const hoursDiff = (now.getTime() - entryDate.getTime()) / (1000 * 60 * 60);
    return hoursDiff <= 36; // Allow editing within 36 hours
  };

  const handleDelete = (entry: JournalEntry) => {
    const updatedEntries = entries.filter(e => e.id !== entry.id);
    setEntries(updatedEntries);
    localStorage.setItem('journalEntries', JSON.stringify(updatedEntries));
    
    toast({
      title: "Entry deleted",
      description: "The journal entry has been removed.",
    });
    
    setReadingEntry(null);
    setDeleteDialog(null);
  };

  const filteredEntries = entries.filter(entry => 
    entry.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    entry.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    entry.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const journalingStreak = () => {
    const sortedEntries = [...entries].sort((a, b) => b.date.getTime() - a.date.getTime());
    let streak = 0;
    let currentDate = new Date();
    
    for (const entry of sortedEntries) {
      if (isSameDay(entry.date, currentDate) || isSameDay(entry.date, new Date(currentDate.getTime() - 86400000))) {
        streak++;
        currentDate = new Date(currentDate.getTime() - 86400000);
      } else {
        break;
      }
    }
    
    return streak;
  };

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-background to-card/50">
        {/* Header */}
        <header className="p-4 border-b border-border/50 bg-card/30 backdrop-blur-sm sticky top-0 z-10">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => navigate('/journal')}
                className="text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Journal
              </Button>
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-accent to-therapeutic flex items-center justify-center">
                  <BookOpen className="h-4 w-4 text-white" />
                </div>
                <div>
                  <h1 className="text-lg font-semibold">Journal Library</h1>
                  <p className="text-xs text-muted-foreground">All your journal entries</p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-3 text-sm text-muted-foreground">
              <span><span className="font-medium text-accent">{journalingStreak()}</span> day streak</span>
              <span><span className="font-medium text-primary">{entries.length}</span> entries</span>
            </div>
          </div>
        </header>

        <div className="max-w-4xl mx-auto p-6 space-y-6">
          {/* Search and Actions */}
          <div className="flex items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search your journal entries..."
                className="pl-10 bg-input/30 border-border/50 focus:border-accent"
              />
            </div>
            <Button
              onClick={() => navigate('/journal')}
              className="btn-mindful"
            >
              <Plus className="h-4 w-4 mr-2" />
              New Entry
            </Button>
          </div>

          {/* Entries Grid */}
          <Card className="card-mindful">
            <CardHeader>
              <CardTitle>Your Journal Entries</CardTitle>
              <p className="text-sm text-muted-foreground">
                {filteredEntries.length === 0 ? 'No entries found' : `${filteredEntries.length} entries`}
              </p>
            </CardHeader>
            <CardContent>
              {filteredEntries.length === 0 ? (
                <div className="text-center py-12">
                  <BookOpen className="h-16 w-16 mx-auto text-muted-foreground/30 mb-6" />
                  <h3 className="text-lg font-medium mb-2">
                    {entries.length === 0 ? 'No journal entries yet' : 'No entries match your search'}
                  </h3>
                  <p className="text-muted-foreground mb-6">
                    {entries.length === 0 
                      ? 'Start your journaling journey by writing your first entry'
                      : 'Try a different search term or browse all entries'
                    }
                  </p>
                  {entries.length === 0 && (
                    <Button
                      onClick={() => navigate('/journal')}
                      className="btn-mindful px-8"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Write First Entry
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredEntries
                    .sort((a, b) => b.date.getTime() - a.date.getTime())
                    .map((entry) => (
                      <Card 
                        key={entry.id}
                        className="cursor-pointer border-border/50 bg-card/50 hover:bg-card transition-all duration-300 hover:scale-[1.01]"
                        onClick={() => setReadingEntry(entry)}
                      >
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between">
                            <div className="flex-1 space-y-3">
                              <div className="flex items-center space-x-3">
                                <h4 className="font-semibold text-lg text-foreground">
                                  {entry.title}
                                </h4>
                                {!canEdit(entry) && (
                                  <Lock className="h-4 w-4 text-muted-foreground" />
                                )}
                              </div>
                              
                              <p className="text-muted-foreground line-clamp-2">
                                {entry.content.length > 150 
                                  ? `${entry.content.substring(0, 150)}...`
                                  : entry.content
                                }
                              </p>
                              
                              <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                                <span className="flex items-center space-x-1">
                                  <CalendarIcon className="h-3 w-3" />
                                  <span>{format(entry.date, 'MMM dd, yyyy')}</span>
                                </span>
                                
                                {entry.mood && (
                                  <span className="flex items-center space-x-1 text-accent">
                                    <span className="capitalize">{entry.mood}</span>
                                  </span>
                                )}
                                
                                <span className="flex items-center space-x-1">
                                  <Clock className="h-3 w-3" />
                                  <span>{format(entry.createdAt, 'h:mm a')}</span>
                                </span>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  }
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Entry Detail Modal */}
      <Dialog open={!!readingEntry} onOpenChange={() => setReadingEntry(null)}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto bg-card border-border/50">
          {readingEntry && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center space-x-2">
                  <BookOpen className="h-5 w-5 text-accent" />
                  <span>{readingEntry.title}</span>
                </DialogTitle>
                <p className="text-sm text-muted-foreground">
                  {format(readingEntry.date, 'EEEE, MMMM dd, yyyy')}
                </p>
              </DialogHeader>

              <div className="space-y-6">
                {/* Content */}
                <div className="prose prose-gray max-w-none">
                  <p className="text-lg leading-relaxed whitespace-pre-wrap text-foreground">
                    {readingEntry.content}
                  </p>
                </div>
                
                {/* Mood */}
                {readingEntry.mood && (
                  <div className="flex items-center space-x-2 p-3 bg-card/50 rounded-lg">
                    <span className="text-sm text-muted-foreground">Mood:</span>
                    <span className="text-sm font-medium capitalize text-accent">{readingEntry.mood}</span>
                  </div>
                )}
                
                {/* Metadata */}
                <div className="text-xs text-muted-foreground pt-4 border-t border-border/30 space-y-1">
                  <p>Written on {format(readingEntry.createdAt, 'PPp')}</p>
                  {readingEntry.updatedAt.getTime() !== readingEntry.createdAt.getTime() && (
                    <p>Last updated {format(readingEntry.updatedAt, 'PPp')}</p>
                  )}
                  {!canEdit(readingEntry) && (
                    <p className="text-muted-foreground/80">Entry locked • Can only edit within 36 hours</p>
                  )}
                </div>
              </div>

              <DialogFooter className="flex justify-between">
                <div className="flex space-x-2">
                  {canEdit(readingEntry) && (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/journal?date=${format(readingEntry.date, 'yyyy-MM-dd')}`)}
                        className="border-border/50"
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setDeleteDialog(readingEntry)}
                        className="border-destructive/50 text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </Button>
                    </>
                  )}
                </div>
                {/* <Button onClick={() => setReadingEntry(null)}>
                  Close
                </Button> */}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteDialog} onOpenChange={() => setDeleteDialog(null)}>
        <AlertDialogContent className="bg-card border-border/50">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Journal Entry</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deleteDialog?.title}"? This action cannot be undone and will permanently remove your journal entry from {deleteDialog && format(deleteDialog.date, 'MMMM dd, yyyy')}.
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