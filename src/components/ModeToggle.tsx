import { useState } from 'react';
import { MessageCircle, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type Mode = 'chat' | 'journal';

interface ModeToggleProps {
  mode: Mode;
  onModeChange: (mode: Mode) => void;
}

export function ModeToggle({ mode, onModeChange }: ModeToggleProps) {
  return (
    <div className="flex items-center gap-1 bg-muted/50 rounded-2xl p-1 backdrop-blur-sm">
      <Button
        variant={mode === 'chat' ? 'default' : 'ghost'}
        size="sm"
        onClick={() => onModeChange('chat')}
        className={cn(
          'rounded-xl px-4 py-2 transition-all duration-300',
          mode === 'chat' 
            ? 'bg-primary text-primary-foreground shadow-[var(--gentle-shadow)]' 
            : 'hover:bg-muted text-muted-foreground'
        )}
      >
        <MessageCircle className="w-4 h-4 mr-2" />
        Chat
      </Button>
      <Button
        variant={mode === 'journal' ? 'default' : 'ghost'}
        size="sm"
        onClick={() => onModeChange('journal')}
        className={cn(
          'rounded-xl px-4 py-2 transition-all duration-300',
          mode === 'journal' 
            ? 'bg-primary text-primary-foreground shadow-[var(--gentle-shadow)]' 
            : 'hover:bg-muted text-muted-foreground'
        )}
      >
        <BookOpen className="w-4 h-4 mr-2" />
        Journal
      </Button>
    </div>
  );
}