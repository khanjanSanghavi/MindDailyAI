import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Send, Mic, Clock, Brain, Heart, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Message {
  id: string;
  sender: 'user' | 'mindtwin';
  content: string;
  timestamp: Date;
}

const ChatInterface = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'mindtwin',
      content: "Hello! I'm MindTwin, your therapeutic companion. I'm here to listen and support you in a safe, non-judgmental space. How are you feeling today?",
      timestamp: new Date()
    }
  ]);

  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sessionStart] = useState(new Date());
  const [messageCount, setMessageCount] = useState(0);
  const [backendState, setBackendState] = useState<any | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // ------------------ OLD BACKEND STATE ------------------
  const buildState = (prompt: string) => ({
    input: prompt,
    currinput: prompt,
    sentiment: 1,
    empathy: "",
    response: "",
    profile: { known: true, age: 25, gender: "Other", sleep: 7, stress: "medium" },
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
      profile: { known: true, age: 25, gender: "Other", sleep: 7, stress: "medium" }
    },
    exit: false,
    stage: "psychologist"
  });
  // --------------------------------------------------------

const handleSendMessage = async () => {
  if (!newMessage.trim()) return;

  const userMessage: Message = {
    id: Date.now().toString(),
    sender: 'user',
    content: newMessage,
    timestamp: new Date()
  };

  setMessages(prev => [...prev, userMessage]);
  setMessageCount(prev => prev + 1);
  setNewMessage('');
  setIsTyping(true);

  try {
    const token = localStorage.getItem("accessToken");
    if (!token) throw new Error("User not logged in");

    // Use backend state if available, otherwise create new one
    const stateToSend = backendState ? { 
      ...backendState, 
      currinput: userMessage.content, 
      input: userMessage.content 
    } : buildState(userMessage.content);

    console.log("DEBUG FRONTEND - Sending state to backend:", stateToSend);
    console.log("DEBUG FRONTEND - psychologist_session being sent:", stateToSend.psychologist_session?.length);

    const res = await fetch("http://127.0.0.1:8000/api/chat", {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`  // <-- attach JWT here
      },
      body: JSON.stringify({ input: userMessage.content, state: stateToSend })
    });

    if (!res.ok) throw new Error(`Error ${res.status}`);
    const data = await res.json();

    // Store returned state for next request
    if (data.state) {
      console.log("DEBUG FRONTEND - Storing backend state:", data.state);
      console.log("DEBUG FRONTEND - psychologist_session:", data.state.psychologist_session);
      setBackendState(data.state);
    } else {
      console.log("DEBUG FRONTEND - No state in response:", data);
    }

    const aiResponse: Message = {
      id: (Date.now() + 1).toString(),
      sender: 'mindtwin',
      content: data.response || "⚠️ Something went wrong, please try again.",
      timestamp: new Date()
    };

    setMessages(prev => [...prev, aiResponse]);

    // ------------------ DISPATCH SENTIMENT ------------------
    const sentiment = data.sentiment ?? 5;
    const today = new Date().toLocaleDateString("en-US", { weekday: "short" });
    window.dispatchEvent(
      new CustomEvent("newMood", {
        detail: { day: today, mood: sentiment, sentiment: sentiment * 10 }
      })
    );
    // -------------------------------------------------------

  } catch (err) {
    const aiResponse: Message = {
      id: (Date.now() + 1).toString(),
      sender: 'mindtwin',
      content: "❌ Server error. Please try again.",
      timestamp: new Date()
    };
    setMessages(prev => [...prev, aiResponse]);
    console.error("Chat error:", err);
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

  const endSession = () => {
    const duration = Math.floor((new Date().getTime() - sessionStart.getTime()) / 60000);
    const sessionSummary = {
      duration,
      messageCount,
      moodKeywords: ['reflective', 'open', 'seeking support'],
      highlights: ['Shared personal feelings', 'Engaged in therapeutic dialogue']
    };
    localStorage.setItem(`session_${Date.now()}`, JSON.stringify(sessionSummary));
    toast({
      title: "Session Ended",
      description: `Great session! You chatted for ${duration} minutes. Your insights have been saved.`,
    });
    navigate('/dashboard');
  };

  const sessionDuration = Math.floor((new Date().getTime() - sessionStart.getTime()) / 60000);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-card/50">
      {/* Header */}
      <header className="p-4 border-b border-border/50 bg-card/30 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => navigate('/dashboard')}
              className="text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-primary to-accent flex items-center justify-center">
                <Brain className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="font-semibold">MindTwin</h1>
                <p className="text-xs text-muted-foreground">Your therapeutic companion</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
            <div className="flex items-center space-x-1">
              <Clock className="h-4 w-4" />
              <span>{sessionDuration}m</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={endSession}
              className="border-border/50 bg-transparent"
            >
              End Session
            </Button>
          </div>
        </div>
      </header>

      {/* Chat Area */}
<div className="max-w-4xl mx-auto flex flex-col h-[calc(100vh-80px)]">
        {/* Messages */}
 <div className="flex-1 p-4 space-y-4 overflow-y-auto scrollbar-hide">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl ${
                  message.sender === 'user'
                    ? 'bg-primary text-primary-foreground rounded-br-md'
                    : 'bg-card border border-border/50 rounded-bl-md'
                }`}
              >
                {message.sender === 'mindtwin' && (
                  <div className="flex items-center space-x-2 mb-2">
                    <Heart className="h-3 w-3 text-primary" />
                    <span className="text-xs font-medium text-primary">MindTwin</span>
                  </div>
                )}
                <p className="text-sm leading-relaxed">{message.content}</p>
                <p className="text-xs opacity-70 mt-2">
                  {message.timestamp.toLocaleTimeString('en-US', { 
                    hour: 'numeric', 
                    minute: '2-digit' 
                  })}
                </p>
              </div>
            </div>
          ))}
          
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-card border border-border/50 rounded-2xl rounded-bl-md px-4 py-3 max-w-xs">
                <div className="flex items-center space-x-2 mb-2">
                  <Heart className="h-3 w-3 text-primary" />
                  <span className="text-xs font-medium text-primary">MindTwin</span>
                </div>
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-muted-foreground/60 rounded-full animate-pulse" />
                  <div className="w-2 h-2 bg-muted-foreground/60 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
                  <div className="w-2 h-2 bg-muted-foreground/60 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
     <div className="p-4 border-t border-border/50 bg-card/30 backdrop-blur-sm sticky bottom-0 z-10">
          <div className="flex items-end space-x-2">
            <div className="flex-1">
              <Input
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Share what's on your mind..."
                className="bg-input/50 border-border/50 focus:border-primary rounded-xl resize-none min-h-[48px] py-3"
                disabled={isTyping}
              />
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="h-12 w-12 rounded-xl text-muted-foreground hover:text-accent"
              disabled={isTyping}
            >
              <Mic className="h-5 w-5" />
            </Button>
            <Button
              onClick={handleSendMessage}
              disabled={!newMessage.trim() || isTyping}
              className="h-12 w-12 rounded-xl btn-mindful p-0"
            >
              <Send className="h-5 w-5" />
            </Button>
          </div>
          
          <p className="text-xs text-muted-foreground mt-2 text-center">
            MindTwin provides supportive conversations but is not a replacement for professional therapy.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
