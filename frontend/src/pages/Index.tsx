import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ModeToggle } from '@/components/ModeToggle';
import { ChatInterface } from '@/components/ChatInterface';
import { JournalInterface } from '@/components/JournalInterface';
import { MoodGraph } from '@/components/MoodGraph';
import { WelcomeSection } from '@/components/WelcomeSection';
import { UserProfile } from '@/components/UserProfile';
import heroImage from '@/assets/hero-mindfulness.jpg';

type Mode = 'chat' | 'journal';

const Index = () => {
  const [mode, setMode] = useState<Mode>('chat');

  // Set dark mode by default
  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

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
            <UserProfile />
          </div>
        </header>

        {/* Main Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 flex-1 min-h-0">
          {/* Welcome Section */}
          <div className="lg:col-span-1 min-h-0 overflow-y-auto scrollbar-hide">
            <WelcomeSection />
          </div>
          
          {/* Main Chat Interface */}
          <div className="lg:col-span-3 min-h-0 overflow-y-auto scrollbar-hide">
            {mode === 'chat' ? <ChatInterface /> : <JournalInterface />}
          </div>
          
          {/* Mood Graph */}
          <div className="lg:col-span-1 min-h-0 overflow-y-auto scrollbar-hide">
            <MoodGraph />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;