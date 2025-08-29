import { useState, useRef, useEffect } from 'react';
import { Send, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
}

export function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: "Hello! Welcome to your safe space 💙 I'm here to listen and support you through whatever you're experiencing. How are you feeling today?",
      sender: 'ai',
      timestamp: new Date()
    }
  ]);

  const suggestedQuestions = [
    "I'm feeling anxious about something... 😰",
    "I want to talk about my relationships 💕",
    "Help me process my emotions 🤔",
    "I'm struggling with stress lately 😮‍💨"
  ];

  

  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    if (scrollAreaRef.current) {
      const scrollElement = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollElement) {
        scrollElement.scrollTop = scrollElement.scrollHeight;
      }
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

const buildState = (prompt: string) => {
  return {
    input: prompt,
    currinput: prompt,
    sentiment: 1,
    empathy: "",
    response: "",
    profile: {
      known: true,
      age: 25,
      gender: "Other",
      sleep: 7,
      stress: "medium"
    },
    profile_prompt: "",
    safety: "",
    safe: true,
    psychologist_session: [],
    memory: {
      last_input: "",
      last_response: "",
      history: [],
      history_len: 0,
      exited: false,
      profile: {
        known: true,
        age: 25,
        gender: "Other",
        sleep: 7,
        stress: "medium"
      }
    },
    exit: false,
    stage: "psychologist"
  };
};

const handleSendMessage = async () => {
  if (!inputValue.trim()) return;

  const userMessage: Message = {
    id: Date.now().toString(),
    text: inputValue,
    sender: 'user',
    timestamp: new Date()
  };

  setMessages(prev => [...prev, userMessage]);
  setInputValue('');
  setIsTyping(true);

  try {
    const state = buildState(userMessage.text);

    const res = await fetch("http://127.0.0.1:8000/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        input: userMessage.text,
        state: state
      }),
    });

    if (!res.ok) throw new Error(`Error ${res.status}`);
    const data = await res.json();

    const aiResponse: Message = {
      id: (Date.now() + 1).toString(),
      text: data.response || "⚠️ Something went wrong, please try again.",
      sender: 'ai',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, aiResponse]);
  } catch (err) {
    const aiResponse: Message = {
      id: (Date.now() + 1).toString(),
      text: "❌ Server error. Please try again.",
      sender: 'ai',
      timestamp: new Date()
    };
    setMessages(prev => [...prev, aiResponse]);
  } finally {
    setIsTyping(false);
  }
};


  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit', 
      hour12: false 
    });
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Chat Header */}
      <div className="bg-card border-b border-border p-4 flex items-center gap-3">
        <div className="relative">
          <div className="w-10 h-10 rounded-full wellness-gradient flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          {/* <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-background"></div> */}
        </div>
        <div className="flex-1">
          <h2 className="font-semibold text-foreground">ManoVerse AI</h2>
          {/* <p className="text-xs text-green-500">Online</p> */}
        </div>
      </div>

      {/* Messages */}
      <ScrollArea 
        ref={scrollAreaRef}
        className="flex-1 bg-muted/20"
      >
        <div className="p-4 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                'flex items-end gap-2 animate-fade-in',
                message.sender === 'user' ? 'justify-end' : 'justify-start'
              )}
            >
              {message.sender === 'ai' && (
                <div className="w-8 h-8 rounded-full wellness-gradient flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
              )}
              <div className="flex flex-col max-w-[80%]">
                <div
                  className={cn(
                    'px-4 py-2 rounded-2xl shadow-sm',
                    message.sender === 'user'
                      ? 'bg-primary text-primary-foreground rounded-br-md'
                      : 'bg-card text-foreground rounded-bl-md border'
                  )}
                >
                  <p className="text-sm leading-relaxed">{message.text}</p>
                </div>
                <div className={cn(
                  'text-xs text-muted-foreground mt-1 px-1',
                  message.sender === 'user' ? 'text-right' : 'text-left'
                )}>
                  {formatTime(message.timestamp)}
                </div>
              </div>
            </div>
          ))}
          
          {isTyping && (
            <div className="flex items-end gap-2 animate-fade-in">
              <div className="w-8 h-8 rounded-full wellness-gradient flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div className="bg-card text-foreground px-4 py-3 rounded-2xl rounded-bl-md border shadow-sm">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-pulse"></div>
                  <div className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Suggested Questions */}
      {messages.length === 1 && (
        <div className="bg-card/50 backdrop-blur-sm mx-4 mb-4 p-4 rounded-2xl border">
          <h4 className="text-sm font-medium text-foreground mb-3">How can I help you today? 💬</h4>
          <div className="grid grid-cols-1 gap-2">
            {suggestedQuestions.map((question, index) => (
              <Button
                key={index}
                variant="ghost"
                className="justify-start text-left h-auto p-3 text-sm text-muted-foreground hover:text-foreground hover:bg-primary/10 rounded-xl"
                onClick={() => setInputValue(question)}
              >
                {question}
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="bg-card border-t border-border p-4">
        <div className="flex items-center gap-3 bg-muted/50 rounded-full px-4 py-2">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Type a message..."
            className="flex-1 border-0 bg-transparent focus-visible:ring-0 placeholder:text-muted-foreground/70"
          />
          <Button
            onClick={handleSendMessage}
            disabled={!inputValue.trim()}
            size="sm"
            className="rounded-full w-8 h-8 p-0 bg-primary hover:bg-primary/90 text-primary-foreground disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
