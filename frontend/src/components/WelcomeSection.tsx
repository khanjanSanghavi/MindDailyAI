import { Heart, Calendar, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export function WelcomeSection() {
  const todayStats = [
    { label: 'Session Time', value: '12 mins', icon: Clock },
    { label: 'Streak', value: '5 days', icon: Calendar }
  ];

  const dailyTips = [
    'Taking deep breaths helps reduce anxiety',
    'Journaling improves emotional clarity',
    'Small daily habits create lasting change'
  ];

  return (
    <div className="space-y-4">
      {/* Welcome Card */}
      <div className="therapy-card">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 mx-auto rounded-full wellness-gradient flex items-center justify-center">
            <Heart className="w-8 h-8 text-white" />
          </div>
          <h3 className="font-semibold text-foreground">Welcome Back</h3>
          <p className="text-sm text-muted-foreground">Your wellness journey continues</p>
        </div>
      </div>

      {/* Today's Stats */}
      <div className="therapy-card">
        <h4 className="font-medium text-foreground mb-3">Today's Progress</h4>
        <div className="space-y-3">
          {todayStats.map((stat, index) => (
            <div key={index} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <stat.icon className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">{stat.label}</span>
              </div>
              <Badge variant="secondary" className="text-xs">
                {stat.value}
              </Badge>
            </div>
          ))}
        </div>
      </div>

      {/* Daily Tips */}
      <div className="therapy-card">
        <h4 className="font-medium text-foreground mb-3">Daily Wellness Tips</h4>
        <div className="space-y-2">
          {dailyTips.map((tip, index) => (
            <div key={index} className="text-xs text-muted-foreground p-2 bg-muted/30 rounded-lg">
              {tip}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}