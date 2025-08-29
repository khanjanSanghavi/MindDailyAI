import { useState } from 'react';
import { Smile, Meh, Frown, Heart, Zap, Cloud } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const MOODS = [
  { id: 'happy', label: 'Happy', icon: Smile, color: 'bg-mindful-warm', value: 5 },
  { id: 'content', label: 'Content', icon: Heart, color: 'bg-mindful-teal', value: 4 },
  { id: 'neutral', label: 'Neutral', icon: Meh, color: 'bg-muted', value: 3 },
  { id: 'low', label: 'Low', icon: Cloud, color: 'bg-mindful-lavender', value: 2 },
  { id: 'sad', label: 'Sad', icon: Frown, color: 'bg-secondary', value: 1 },
];

const ENERGY_LEVELS = [
  { id: 'high', label: 'High Energy', icon: Zap, color: 'bg-mindful-warm' },
  { id: 'medium', label: 'Balanced', icon: Heart, color: 'bg-mindful-teal' },
  { id: 'low', label: 'Low Energy', icon: Cloud, color: 'bg-mindful-lavender' },
];

export function MoodTracker() {
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [selectedEnergy, setSelectedEnergy] = useState<string | null>(null);
  const [weeklyMoods] = useState([4, 3, 5, 2, 4, 5, 4]); // Mock data for the week

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div className="h-full flex flex-col gap-4">
      {/* Current Mood Selection */}
      <div className="therapy-card">
        <h3 className="text-lg font-semibold mb-4 text-foreground">How are you feeling right now?</h3>
        <div className="grid grid-cols-5 gap-3">
          {MOODS.map((mood) => {
            const Icon = mood.icon;
            return (
              <Button
                key={mood.id}
                variant="ghost"
                className={cn(
                  'mood-bubble h-16 w-full flex-col gap-1 p-2',
                  selectedMood === mood.id && 'ring-2 ring-primary'
                )}
                onClick={() => setSelectedMood(mood.id)}
              >
                <div className={cn('w-8 h-8 rounded-full flex items-center justify-center', mood.color)}>
                  <Icon className="w-4 h-4 text-white" />
                </div>
                <span className="text-xs">{mood.label}</span>
              </Button>
            );
          })}
        </div>
      </div>

      {/* Energy Level */}
      <div className="therapy-card">
        <h3 className="text-lg font-semibold mb-4 text-foreground">Energy Level</h3>
        <div className="grid grid-cols-3 gap-3">
          {ENERGY_LEVELS.map((energy) => {
            const Icon = energy.icon;
            return (
              <Button
                key={energy.id}
                variant="ghost"
                className={cn(
                  'mood-bubble h-16 flex-col gap-1 p-3',
                  selectedEnergy === energy.id && 'ring-2 ring-primary'
                )}
                onClick={() => setSelectedEnergy(energy.id)}
              >
                <div className={cn('w-8 h-8 rounded-full flex items-center justify-center', energy.color)}>
                  <Icon className="w-4 h-4 text-white" />
                </div>
                <span className="text-xs text-center">{energy.label}</span>
              </Button>
            );
          })}
        </div>
      </div>

      {/* Weekly Mood Graph */}
      <div className="therapy-card">
        <h3 className="text-lg font-semibold mb-4 text-foreground">This Week's Journey</h3>
        <div className="flex items-end justify-between h-32 gap-2">
          {weeklyMoods.map((mood, index) => (
            <div key={days[index]} className="flex flex-col items-center gap-2 flex-1">
              <div 
                className="w-full bg-mindful-teal/20 rounded-t-lg transition-all duration-300 flex items-end justify-center"
                style={{ height: `${(mood / 5) * 100}%` }}
              >
                <div 
                  className="w-full wellness-gradient rounded-t-lg transition-all duration-500"
                  style={{ height: `${Math.max(mood / 5 * 100, 10)}%` }}
                />
              </div>
              <span className="text-xs text-muted-foreground">{days[index]}</span>
            </div>
          ))}
        </div>
        <div className="flex justify-between text-xs text-muted-foreground mt-2">
          <span>Low</span>
          <span>High</span>
        </div>
      </div>

      {/* Insights */}
      <div className="therapy-card">
        <h3 className="text-lg font-semibold mb-3 text-foreground">Gentle Insights</h3>
        <div className="space-y-2 text-sm text-muted-foreground">
          <p>• Your mood has been trending upward this week - that's wonderful progress!</p>
          <p>• Consider what contributed to your positive days for future reference.</p>
          <p>• Remember, it's normal for moods to fluctuate. Be kind to yourself.</p>
        </div>
      </div>
    </div>
  );
}