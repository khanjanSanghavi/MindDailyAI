import { useState } from 'react';
import { Save, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { format } from 'date-fns';

export function JournalInterface() {
  const [journalEntry, setJournalEntry] = useState('');
  const [savedEntries, setSavedEntries] = useState<Array<{ id: string; content: string; date: Date }>>([]);

  const handleSave = () => {
    if (!journalEntry.trim()) return;

    const newEntry = {
      id: Date.now().toString(),
      content: journalEntry,
      date: new Date()
    };

    setSavedEntries(prev => [newEntry, ...prev]);
    setJournalEntry('');
  };

  return (
    <div className="flex flex-col h-full">
      {/* Journal Header */}
      <div className="therapy-card mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-mindful-lavender flex items-center justify-center">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">Personal Journal</h2>
              <p className="text-sm text-muted-foreground">{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Writing Area */}
      <div className="therapy-card mb-4 flex-1">
        <div className="h-full flex flex-col">
          <h3 className="text-lg font-medium mb-4 text-foreground">What's on your mind today?</h3>
          <Textarea
            value={journalEntry}
            onChange={(e) => setJournalEntry(e.target.value)}
            placeholder="Take a moment to reflect... Write about your thoughts, feelings, or experiences. This is your safe space."
            className="flex-1 resize-none border-0 bg-muted/30 focus-visible:ring-primary text-base leading-relaxed"
          />
          
          <div className="flex justify-end mt-4">
            <Button
              onClick={handleSave}
              disabled={!journalEntry.trim()}
              className="bg-mindful-lavender hover:bg-mindful-lavender/90 text-white rounded-xl"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Entry
            </Button>
          </div>
        </div>
      </div>

      {/* Recent Entries */}
      {savedEntries.length > 0 && (
        <div className="therapy-card">
          <h3 className="text-lg font-medium mb-4 text-foreground">Recent Entries</h3>
          <div className="space-y-3 max-h-48 overflow-y-auto scrollbar-hide">
            {savedEntries.slice(0, 2).map((entry) => (
              <div key={entry.id} className="p-3 bg-muted/30 rounded-xl">
                <div className="text-xs text-muted-foreground mb-1">
                  {format(entry.date, 'MMM d, h:mm a')}
                </div>
                <p className="text-sm line-clamp-2">{entry.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}