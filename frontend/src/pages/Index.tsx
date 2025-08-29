import { useState, useEffect } from 'react';
import { Settings, Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ModeToggle } from '@/components/ModeToggle';
import { ChatInterface } from '@/components/ChatInterface';
import { JournalInterface } from '@/components/JournalInterface';
import { MoodTracker } from '@/components/MoodTracker';
import { TherapyDashboard } from '@/components/TherapyDashboard';
import heroImage from '@/assets/hero-mindfulness.jpg';

type Mode = 'chat' | 'journal';

const Index = () => {
  const [mode, setMode] = useState<Mode>('chat');
  const [isDarkMode, setIsDarkMode] = useState(true);

  // Set dark mode by default
  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
  };

  return (
    <div className="h-screen bg-background overflow-hidden">
      {/* Hero Background */}
      <div 
        className="fixed inset-0 opacity-5 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${heroImage})` }}
      />
      
      {/* Main Content */}
      <div className="relative z-10 h-full flex flex-col container mx-auto px-4 py-4">
        {/* Header */}
        <header className="flex items-center justify-between mb-4 flex-shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl wellness-gradient flex items-center justify-center">
              <span className="text-white font-bold text-xl">M</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">ManoVerse</h1>
              <p className="text-sm text-muted-foreground">Your AI Psychologist</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <ModeToggle mode={mode} onModeChange={setMode} />
            
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="rounded-xl"
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </Button>
            
            <Button variant="ghost" size="icon" className="rounded-xl">
              <Settings className="w-5 h-5" />
            </Button>
          </div>
        </header>

        {/* Main Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 flex-1 min-h-0">
          {/* Dashboard Sidebar */}
          <div className="lg:col-span-1 min-h-0 overflow-y-auto scrollbar-hide">
            <TherapyDashboard />
          </div>
          
          {/* Main Interface */}
          <div className="lg:col-span-2 min-h-0 overflow-y-auto scrollbar-hide">
            {mode === 'chat' ? <ChatInterface /> : <JournalInterface />}
          </div>
          
          {/* Mood Tracking Sidebar */}
          <div className="lg:col-span-1 min-h-0 overflow-y-auto scrollbar-hide">
            <MoodTracker />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;