import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from '@/components/ui/alert-dialog';
import { ArrowLeft, Heart, Library, Play, Pause, Edit, Trash2, Clock, Mic, AlertTriangle, Brain, CloudRain, Zap } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

interface BreakdownEntry {
  id: string;
  scenario: string;
  content: string;
  intensity: string;
  timestamp: Date;
  voiceNote?: string;
  copingUsed: string[];
}

const scenarioIcons = {
  panic_attack: AlertTriangle,
  anxiety_spike: Brain,
  sudden_sadness: CloudRain,
  overwhelming_stress: Zap,
  free_write: Heart
};

const scenarioTitles = {
  panic_attack: 'Panic Attack',
  anxiety_spike: 'Anxiety Spike',
  sudden_sadness: 'Sudden Sadness',
  overwhelming_stress: 'Overwhelming Stress',
  free_write: 'Free Expression'
};

const BreakdownLibrary = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [entries, setEntries] = useState<BreakdownEntry[]>([]);
  const [selectedEntry, setSelectedEntry] = useState<BreakdownEntry | null>(null);
  const [playingVoice, setPlayingVoice] = useState<string | null>(null);
  const [deleteDialog, setDeleteDialog] = useState<BreakdownEntry | null>(null);

  // Load entries on mount
  useEffect(() => {
    const savedEntries = localStorage.getItem('breakdownEntries');
    if (savedEntries) {
      const parsed = JSON.parse(savedEntries).map((entry: any) => ({
        ...entry,
        timestamp: new Date(entry.timestamp)
      }));
      setEntries(parsed);
    }
  }, []);

  const canEdit = (entry: BreakdownEntry) => {
    const now = new Date();
    const entryDate = new Date(entry.timestamp);
    const hoursDiff = (now.getTime() - entryDate.getTime()) / (1000 * 60 * 60);
    return hoursDiff <= 36; // Allow editing within 36 hours
  };

  const handleDelete = (entry: BreakdownEntry) => {
    const updatedEntries = entries.filter(e => e.id !== entry.id);
    setEntries(updatedEntries);
    localStorage.setItem('breakdownEntries', JSON.stringify(updatedEntries));
    
    toast({
      title: "Entry deleted",
      description: "Your breakdown entry has been removed.",
    });
    
    setSelectedEntry(null);
    setDeleteDialog(null);
  };

  const playVoiceNote = (filename: string) => {
    if (playingVoice === filename) {
      setPlayingVoice(null);
      toast({
        title: "Playback stopped",
        description: "Voice note playback has been stopped.",
      });
    } else {
      setPlayingVoice(filename);
      toast({
        title: "Playing voice note",
        description: "Your voice note is now playing.",
      });
      // Simulate playback duration
      setTimeout(() => setPlayingVoice(null), 5000);
    }
  };

  const getScenarioTitle = (scenarioId: string) => {
    return scenarioTitles[scenarioId as keyof typeof scenarioTitles] || 'Free Expression';
  };

  const getScenarioIcon = (scenarioId: string) => {
    const IconComponent = scenarioIcons[scenarioId as keyof typeof scenarioIcons] || Heart;
    return IconComponent;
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
                onClick={() => navigate('/breakdown')}
                className="text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Breakdown
              </Button>
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-therapeutic to-accent flex items-center justify-center">
                  <Library className="h-4 w-4 text-white" />
                </div>
                <div>
                  <h1 className="text-lg font-semibold">Breakdown Library</h1>
                  <p className="text-xs text-muted-foreground">Your emotional journey records</p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-3 text-sm text-muted-foreground">
              <span><span className="font-medium text-primary">{entries.length}</span> entries</span>
            </div>
          </div>
        </header>

        <div className="max-w-4xl mx-auto p-6 space-y-6">
          {/* Entries List */}
          <Card className="card-mindful">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Heart className="h-5 w-5 text-therapeutic" />
                <span>Your Breakdown History</span>
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                {entries.length === 0 ? 'No entries yet' : `${entries.length} entries recorded`}
              </p>
            </CardHeader>
            <CardContent>
              {entries.length === 0 ? (
                <div className="text-center py-12">
                  <Heart className="h-16 w-16 mx-auto text-muted-foreground/30 mb-6" />
                  <h3 className="text-lg font-medium mb-2">No breakdown entries yet</h3>
                  <p className="text-muted-foreground mb-6">
                    When you need support, your entries will appear here
                  </p>
                  <Button
                    onClick={() => navigate('/breakdown')}
                    className="btn-mindful px-8"
                  >
                    Create First Entry
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {entries
                    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
                    .map((entry) => {
                      const IconComponent = getScenarioIcon(entry.scenario);
                      return (
                        <Card 
                          key={entry.id}
                          className="cursor-pointer border-border/50 bg-card/50 hover:bg-card transition-all duration-300 hover:scale-[1.01]"
                          onClick={() => setSelectedEntry(entry)}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between">
                              <div className="flex-1 space-y-2">
                                <div className="flex items-center space-x-3">
                                  <IconComponent className="h-4 w-4 text-therapeutic" />
                                  <h4 className="font-semibold text-foreground">
                                    {getScenarioTitle(entry.scenario)}
                                  </h4>
                                  <span className={`text-xs px-2 py-1 rounded-full ${
                                    entry.intensity === 'severe' ? 'bg-destructive/20 text-destructive' :
                                    entry.intensity === 'high' ? 'bg-orange-500/20 text-orange-400' :
                                    entry.intensity === 'moderate' ? 'bg-yellow-500/20 text-yellow-400' :
                                    'bg-green-500/20 text-green-400'
                                  }`}>
                                    {entry.intensity}
                                  </span>
                                </div>
                                <p className="text-sm text-muted-foreground line-clamp-2">
                                  {entry.content.substring(0, 120)}...
                                </p>
                                <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                                  <span className="flex items-center space-x-1">
                                    <Clock className="h-3 w-3" />
                                    <span>{format(entry.timestamp, 'MMM dd, yyyy • h:mm a')}</span>
                                  </span>
                                  {entry.voiceNote && (
                                    <span className="flex items-center space-x-1 text-accent">
                                      <Mic className="h-3 w-3" />
                                      <span>Voice note</span>
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })
                  }
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Entry Detail Modal */}
      <Dialog open={!!selectedEntry} onOpenChange={() => setSelectedEntry(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto bg-card border-border/50">
          {selectedEntry && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center space-x-2">
                  {React.createElement(getScenarioIcon(selectedEntry.scenario), { className: "h-5 w-5 text-therapeutic" })}
                  <span>{getScenarioTitle(selectedEntry.scenario)}</span>
                </DialogTitle>
                <p className="text-sm text-muted-foreground">
                  {format(selectedEntry.timestamp, 'EEEE, MMMM dd, yyyy • h:mm a')}
                </p>
              </DialogHeader>

              <div className="space-y-6">
                {/* Intensity Badge */}
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-muted-foreground">Intensity:</span>
                  <span className={`text-sm px-3 py-1 rounded-full font-medium ${
                    selectedEntry.intensity === 'severe' ? 'bg-destructive/20 text-destructive' :
                    selectedEntry.intensity === 'high' ? 'bg-orange-500/20 text-orange-400' :
                    selectedEntry.intensity === 'moderate' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-green-500/20 text-green-400'
                  }`}>
                    {selectedEntry.intensity} - {
                      selectedEntry.intensity === 'severe' ? 'Extremely distressed' :
                      selectedEntry.intensity === 'high' ? 'Very distressed' :
                      selectedEntry.intensity === 'moderate' ? 'Noticeably distressed' :
                      'Slightly upset'
                    }
                  </span>
                </div>

                {/* Content */}
                <div className="prose prose-gray max-w-none">
                  <p className="text-base leading-relaxed whitespace-pre-wrap text-foreground">
                    {selectedEntry.content}
                  </p>
                </div>

                {/* Voice Note */}
                {selectedEntry.voiceNote && (
                  <div className="p-4 bg-card/50 rounded-lg border border-border/30">
                    <h4 className="font-medium text-sm mb-3 flex items-center space-x-2">
                      <Mic className="h-4 w-4 text-therapeutic" />
                      <span>Voice Note</span>
                    </h4>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => playVoiceNote(selectedEntry.voiceNote!)}
                      className="border-border/50 bg-card/50"
                    >
                      {playingVoice === selectedEntry.voiceNote ? (
                        <>
                          <Pause className="h-4 w-4 mr-2" />
                          Stop Playback
                        </>
                      ) : (
                        <>
                          <Play className="h-4 w-4 mr-2" />
                          Play Voice Note
                        </>
                      )}
                    </Button>
                  </div>
                )}

                {/* Coping Techniques Used */}
                {selectedEntry.copingUsed.length > 0 && (
                  <div className="p-4 bg-therapeutic/10 rounded-lg border border-therapeutic/20">
                    <h4 className="font-medium text-sm mb-3 text-therapeutic">Coping Techniques Used</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedEntry.copingUsed.map((technique, index) => (
                        <span key={index} className="text-xs px-2 py-1 bg-therapeutic/20 text-therapeutic rounded-full">
                          {technique}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <DialogFooter className="flex justify-between">
                <div className="flex space-x-2">
                  {canEdit(selectedEntry) && (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/breakdown?edit=${selectedEntry.id}`)}
                        className="border-border/50"
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setDeleteDialog(selectedEntry)}
                        className="border-destructive/50 text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </Button>
                    </>
                  )}
                </div>
                <Button onClick={() => setSelectedEntry(null)}>
                  Close
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteDialog} onOpenChange={() => setDeleteDialog(null)}>
        <AlertDialogContent className="bg-card border-border/50">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Breakdown Entry</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this breakdown entry? This action cannot be undone and will permanently remove your record from {deleteDialog && format(deleteDialog.timestamp, 'MMMM dd, yyyy')}.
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

export default BreakdownLibrary;