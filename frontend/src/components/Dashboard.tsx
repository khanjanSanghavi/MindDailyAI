import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  MessageCircle,
  BookOpen,
  Heart,
  BarChart3,
  User,
  Settings,
  LogOut,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format, isSameDay, subDays } from "date-fns";

interface JournalEntry {
  id: string;
  date: Date;
  moodScore: number; // 1-10 scale
}

const Dashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [userName, setUserName] = useState("Friend");
  const [userRole, setUserRole] = useState("User");
  const [currentTime, setCurrentTime] = useState(new Date());
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [chatSessions, setChatSessions] = useState<number[]>([]); // simple numeric array for demo
  const [daysStreak, setDaysStreak] = useState(0);
  // const [daysStreak, setDaysStreak] = useState(0);          // Current streak count
  const [streakWarning, setStreakWarning] = useState(false); // Warning if streak is at risk

  useEffect(() => {
    const savedJournals = localStorage.getItem("journalEntries");
    const parsedJournals: JournalEntry[] = savedJournals
      ? JSON.parse(savedJournals).map(
        (e: { id: string; date: string; moodScore: number }) => ({
          ...e,
          date: new Date(e.date),
        })
      )
      : [];
    setJournalEntries(parsedJournals);

    // Compute streak with gap handling
    let streak = 0;
    let showWarning = false;
    if (parsedJournals.length > 0) {
      parsedJournals.sort((a, b) => b.date.getTime() - a.date.getTime());
      let lastDate = new Date();
      for (const entry of parsedJournals) {
        const diffHours =
          (lastDate.getTime() - entry.date.getTime()) / (1000 * 60 * 60);
        if (diffHours <= 24) {
          streak++;
        } else if (diffHours <= 60) {
          // Missed 1–2.5 days: warning
          streak++;
          showWarning = true;
          break;
        } else {
          // Missed more than 2.5 days: reset streak
          streak = 0;
          break;
        }
        lastDate = entry.date;
      }
    }
    setDaysStreak(streak);
    setStreakWarning(showWarning); // New state for warning
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    toast({
      title: "Logged out",
      description: "Take care of yourself. See you soon!",
    });
    navigate("/");
  };

  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const averageMood = journalEntries.length
    ? journalEntries.reduce((sum, e) => sum + (e.moodScore || 5), 0) /
    journalEntries.length
    : 0;

  const userFeatures = [
    {
      id: "chat",
      title: "Chat with MindTwin",
      description: "Have a conversation with your AI therapeutic companion",
      icon: MessageCircle,
      color: "primary",
      route: "/chat",
    },
    {
      id: "journal",
      title: "Daily Journal",
      description: "Reflect on your day and track your mental wellness journey",
      icon: BookOpen,
      color: "accent",
      route: "/journal",
    },
    {
      id: "breakdown",
      title: "Quick Rehab",
      description:
        "Express sudden emotions and get immediate grounding support",
      icon: Heart,
      color: "therapeutic",
      route: "/breakdown",
    },
  ];

  const psychologistFeatures = [
    {
      id: "clients",
      title: "Client Wellness",
      description: "View and support your clients' wellness journeys",
      icon: User,
      color: "primary",
      route: "/clients",
    },
    {
      id: "insights",
      title: "Progress Insights",
      description: "Monitor client progress and wellness trends",
      icon: BarChart3,
      color: "accent",
      route: "/insights",
    },
    {
      id: "settings",
      title: "Settings",
      description: "Configure therapeutic protocols and preferences",
      icon: Settings,
      color: "therapeutic",
      route: "/settings",
    },
  ];

  const features =
    userRole === "Psychologist" ? psychologistFeatures : userFeatures;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-card/50">
      {/* Header */}
      <header className="p-6 border-b border-border/50 backdrop-blur-sm bg-card/30">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              MindDaily
            </h1>
            <p className="text-muted-foreground text-sm">
              Your wellness companion
            </p>
          </div>
          <div className="flex items-center space-x-4">
             {/* Replace the existing Profile button with:  AKSHAN CODE
            <Button
              variant="outline"
              onClick={() => navigate("/profile-settings")}
              className="border-border/50 bg-transparent backdrop-blur-sm"
            >
              <User className="h-4 w-4 mr-2" /> Profile
            </Button>  */}

            <Button 
              variant="outline"
              onClick={() => navigate("/profile")}
              className="border-border/50 bg-transparent backdrop-blur-sm"
            >
              <User className="h-4 w-4 mr-2" /> Profile
            </Button> 
            <Button
              variant="ghost"
              onClick={handleLogout}
              className="text-muted-foreground hover:text-destructive"
            >
              <LogOut className="h-4 w-4 mr-2" /> Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-6">
        {/* Welcome Section */}
        <div className="mb-8">
          <div className="card-mindful p-8 rounded-2xl text-center relative overflow-hidden">
            <div className="absolute top-4 right-4 text-xs text-muted-foreground">
              {currentTime.toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </div>
            <div className="relative z-10">
              <h2 className="text-3xl font-bold mb-2">
                {getGreeting()}, {userName}!
              </h2>
              <p className="text-lg text-muted-foreground mb-6">
                {userRole === "Psychologist"
                  ? "Ready to support your clients today?"
                  : "How are you feeling today? Your wellness journey continues here."}
              </p>
              {userRole === "User" && (
                <Button
                  onClick={() => navigate("/mood-check")}
                  className="btn-therapeutic"
                >
                  Quick Mood Check
                </Button>
              )}
            </div>
            <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-primary/10 blur-2xl" />
            <div className="absolute -bottom-10 -left-10 w-24 h-24 rounded-full bg-accent/10 blur-xl" />
          </div>
        </div>

        {/* Main Features */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {features.map((feature) => {
            const IconComponent = feature.icon;
            return (
              <Card
                key={feature.id}
                className="card-mindful border-border/50 cursor-pointer group transition-all duration-300"
                onClick={() => navigate(feature.route)}
              >
                <CardHeader className="pb-4">
                  <div
                    className={`w-12 h-12 rounded-2xl bg-${feature.color}/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
                  >
                    <IconComponent
                      className={`h-6 w-6 text-${feature.color}`}
                    />
                  </div>
                  <CardTitle className="text-xl font-semibold">
                    {feature.title}
                  </CardTitle>
                  <CardDescription className="text-muted-foreground">
                    {feature.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    variant="ghost"
                    className={`w-full justify-start text-${feature.color} hover:bg-${feature.color}/10`}
                  >
                    Open {feature.title}
                    <svg
                      className="w-4 h-4 ml-auto group-hover:translate-x-1 transition-transform"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Quick Stats for Users */}
        {userRole === "User" && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* Chat Sessions */}
            <div className="card-mindful p-4 rounded-xl text-center">
              <div className="text-2xl font-bold text-primary mb-1">
                {chatSessions.length}
              </div>
              <div className="text-sm text-muted-foreground">Chat Sessions</div>
            </div>

            {/* Journal Entries */}
            <div className="card-mindful p-4 rounded-xl text-center">
              <div className="text-2xl font-bold text-accent mb-1">
                {journalEntries.length}
              </div>
              <div className="text-sm text-muted-foreground">
                Journal Entries
              </div>
            </div>

            {/* Days Streak */}
            <div
              className={`card-mindful p-4 rounded-xl text-center ${streakWarning ? "bg-yellow-100" : ""
                }`}
            >
              <div
                className={`text-2xl font-bold ${streakWarning ? "text-yellow-600" : "text-therapeutic"
                  } mb-1`}
              >
                {daysStreak}
              </div>
              <div className="text-sm text-muted-foreground">Days Streak</div>
            </div>

            {/* Mood Score */}
            <div className="card-mindful p-4 rounded-xl">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-muted-foreground">
                  Mood Score
                </span>
                <span className="text-lg font-bold text-wellness">
                  {averageMood.toFixed(1)}
                </span>
              </div>
              <div className="w-full h-2 bg-muted-foreground/20 rounded-full overflow-hidden">
                <div
                  className="h-2 bg-wellness rounded-full transition-all duration-500"
                  style={{ width: `${(averageMood / 10) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
