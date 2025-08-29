import { Calendar, Clock, Heart, TrendingUp, BookOpen, Users, Target } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export function TherapyDashboard() {
  const quickActions = [
    { icon: Heart, label: 'Quick Mood Check', color: 'bg-red-500/10 text-red-600 dark:text-red-400' },
    { icon: BookOpen, label: 'Today\'s Journal', color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400' },
    { icon: Target, label: 'Set Goal', color: 'bg-green-500/10 text-green-600 dark:text-green-400' },
    { icon: Users, label: 'Community', color: 'bg-purple-500/10 text-purple-600 dark:text-purple-400' }
  ];

  const todayStats = [
    { label: 'Session Time', value: '12 mins', icon: Clock },
    { label: 'Mood Score', value: '7.2/10', icon: TrendingUp },
    { label: 'Streak', value: '5 days', icon: Calendar }
  ];

  const recentInsights = [
    'Your mood improves after journaling sessions',
    'Morning reflections boost your positivity',
    'Sleep quality affects your emotional state'
  ];

  return (
    <div className="h-full flex flex-col gap-4">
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

      {/* Quick Actions */}
      <div className="therapy-card">
        <h4 className="font-medium text-foreground mb-3">Quick Actions</h4>
        <div className="grid grid-cols-2 gap-2">
          {quickActions.map((action, index) => (
            <Button
              key={index}
              variant="ghost"
              className="h-auto p-3 flex flex-col items-center gap-2 hover:bg-muted/50"
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${action.color}`}>
                <action.icon className="w-4 h-4" />
              </div>
              <span className="text-xs text-center leading-tight">{action.label}</span>
            </Button>
          ))}
        </div>
      </div>

      {/* Recent Insights */}
      <div className="therapy-card">
        <h4 className="font-medium text-foreground mb-3">Recent Insights</h4>
        <div className="space-y-2">
          {recentInsights.map((insight, index) => (
            <div key={index} className="text-xs text-muted-foreground p-2 bg-muted/30 rounded-lg">
              {insight}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}