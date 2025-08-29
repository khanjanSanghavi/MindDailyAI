import { useState, useRef, useEffect } from 'react';
import { Send, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
      text: "Hello! Welcome to your safe space. I'm here to listen and support you through whatever you're experiencing. How are you feeling today?",
      sender: 'ai',
      timestamp: new Date()
    }
  ]);

  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const suggestedQuestions = [
    "I'm feeling anxious about something...",
    "I want to talk about my relationships",
    "Help me process my emotions",
    "I'm struggling with stress lately"
  ];

  // 🧠 replicate the state object from Streamlit
  const buildState = (prompt: string) => {
    return {
      input: prompt,
      currinput: prompt,
      sentiment: 1,
      empathy: "",
      response: "",
      profile: {
        known: true,
        age: 25,          // TODO: replace with real user data if available
        gender: "Other",  // can integrate with auth/profile later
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

      const response = await fetch("http://127.0.0.1:8000/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input: userMessage.text,
          state: state
        })
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}`);
      }

      const data = await response.json();

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: data.response || "Hmm, I’m thinking...",
        sender: 'ai',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 2).toString(),
        text: "⚠️ Could not connect to the server. Make sure the backend is running.",
        sender: 'ai',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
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

  return (
    <div className="flex flex-col h-full">
      {/* Chat Header */}
      <div className="therapy-card mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full wellness-gradient flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-semibold text-foreground">ManoVerse</h2>
            <p className="text-sm text-muted-foreground">Your compassionate companion</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto therapy-card mb-4 p-3 space-y-3">
        {messages.map((message) => (
          <div
            key={message.id}
            className={cn(
              'flex',
              message.sender === 'user' ? 'justify-end' : 'justify-start'
            )}
          >
            <div
              className={cn(
                'chat-message',
                message.sender === 'user'
                  ? 'bg-primary text-primary-foreground ml-8'
                  : 'bg-muted text-muted-foreground mr-8'
              )}
            >
              {message.text}
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex justify-start">
            <div className="chat-message bg-muted text-muted-foreground mr-8">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-current rounded-full animate-pulse"></div>
                <div className="w-2 h-2 bg-current rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-2 h-2 bg-current rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Suggested Questions */}
      {messages.length === 1 && (
        <div className="therapy-card mb-4">
          <h4 className="text-sm font-medium text-foreground mb-3">How can I help you today?</h4>
          <div className="grid grid-cols-1 gap-2">
            {suggestedQuestions.map((question, index) => (
              <Button
                key={index}
                variant="ghost"
                className="justify-start text-left h-auto p-3 text-sm text-muted-foreground hover:text-foreground hover:bg-muted/50"
                onClick={() => setInputValue(question)}
              >
                {question}
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="therapy-card">
        <div className="flex gap-3">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Share what's on your mind..."
            className="flex-1 border-0 bg-muted/50 focus-visible:ring-primary"
          />
          <Button
            onClick={handleSendMessage}
            disabled={!inputValue.trim()}
            className="shrink-0 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
