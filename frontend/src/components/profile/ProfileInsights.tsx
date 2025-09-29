import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  ArrowLeft,
  User,
  Camera,
  Award,
  TrendingUp,
  Calendar,
  MessageCircle,
  BookOpen,
  Heart,
  Zap,
  Target,
  Star,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<any>;
  unlocked: boolean;
  unlockedAt?: Date;
  progress?: number;
  target?: number;
}

interface UserStats {
  journalingStreak: number;
  totalSessions: number;
  averageMood: number;
  lastActive: Date;
  totalJournalEntries: number;
  daysActive: number;
}

const ProfileInsights = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [userInfo, setUserInfo] = useState({
    name: "",
    email: "",
    bio: "",
    dateJoined: new Date(), // Keep as Date object
    avatar: "",
  });
  const [stats, setStats] = useState<UserStats>({
    journalingStreak: 0,
    totalSessions: 0,
    averageMood: 0,
    lastActive: new Date(),
    totalJournalEntries: 0,
    daysActive: 0,
  });
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("accessToken");
        if (!token) return;

        const res = await fetch(`http://127.0.0.1:8000/users/${localStorage.getItem("userId")}`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) throw new Error("Failed to fetch profile");

        const data = await res.json();

        // Fixed: Properly handle dateJoined as Date object
        let dateJoined = new Date();
        if (data.date_joined) {
          // Try to parse the date_joined from API
          const parsedDate = new Date(data.date_joined);
          if (!isNaN(parsedDate.getTime())) {
            dateJoined = parsedDate;
          }
        }

        setUserInfo({
          id: data.id,
          name: data.name,
          email: data.email,
          role: data.role,
          bio: data.bio || "No bio set yet", // placeholder until DB has bio
          dateJoined: dateJoined, // Now always a Date object
          avatar: data.avatar || "", // placeholder
        });
      } catch (err) {
        console.error("Profile fetch error:", err);
      }
    };

    fetchProfile();
  }, []);

  // Initialize stats and achievements after userInfo is loaded
  useEffect(() => {
    if (userInfo.name) {
      // Only calculate when profile is loaded
      calculateStats();
      initializeAchievements();
    }
  }, [userInfo.name]);

  if (!userInfo.name) {
    // Check for name instead of userInfo
    return (
      <Card className="p-6 shadow-md">
        <CardHeader>
          <CardTitle>Loading Profile...</CardTitle>
        </CardHeader>
      </Card>
    );
  }

  const calculateStats = () => {
    // Get journal entries
    const journalEntries = JSON.parse(
      localStorage.getItem("journalEntries") || "[]"
    );
    const sessions = Object.keys(localStorage).filter((key) =>
      key.startsWith("session_")
    );

    // Calculate journaling streak
    const sortedEntries = journalEntries
      .map((entry: any) => ({ ...entry, date: new Date(entry.date) }))
      .sort((a: any, b: any) => b.date.getTime() - a.date.getTime());

    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    for (const entry of sortedEntries) {
      const entryDate = new Date(entry.date);
      entryDate.setHours(0, 0, 0, 0);

      if (
        entryDate.getTime() === currentDate.getTime() ||
        entryDate.getTime() === currentDate.getTime() - 86400000
      ) {
        streak++;
        currentDate = new Date(currentDate.getTime() - 86400000);
      } else {
        break;
      }
    }

    setStats({
      journalingStreak: streak,
      totalSessions: sessions.length,
      averageMood: 7.2, // Mock data
      lastActive: new Date(),
      totalJournalEntries: journalEntries.length,
      daysActive: Math.max(streak, journalEntries.length),
    });
  };

  const initializeAchievements = () => {
    const journalEntries = JSON.parse(
      localStorage.getItem("journalEntries") || "[]"
    );
    const sessions = Object.keys(localStorage).filter((key) =>
      key.startsWith("session_")
    );

    const achievementsList: Achievement[] = [
      {
        id: "first_journal",
        title: "First Steps",
        description: "Write your first journal entry",
        icon: BookOpen,
        unlocked: journalEntries.length >= 1,
        unlockedAt:
          journalEntries.length >= 1
            ? new Date(journalEntries[0]?.createdAt)
            : undefined,
      },
      {
        id: "journal_streak_3",
        title: "Building Habits",
        description: "Maintain a 3-day journaling streak",
        icon: Calendar,
        unlocked: stats.journalingStreak >= 3,
        progress: Math.min(stats.journalingStreak, 3),
        target: 3,
      },
      {
        id: "journal_streak_7",
        title: "Week Warrior",
        description: "Maintain a 7-day journaling streak",
        icon: Target,
        unlocked: stats.journalingStreak >= 7,
        progress: Math.min(stats.journalingStreak, 7),
        target: 7,
      },
      {
        id: "first_chat",
        title: "Breaking the Ice",
        description: "Complete your first chat session",
        icon: MessageCircle,
        unlocked: sessions.length >= 1,
      },
      {
        id: "mindful_writer",
        title: "Mindful Writer",
        description: "Write 10 journal entries",
        icon: BookOpen,
        unlocked: journalEntries.length >= 10,
        progress: Math.min(journalEntries.length, 10),
        target: 10,
      },
      {
        id: "wellness_champion",
        title: "Wellness Champion",
        description: "Use all three main features (Chat, Journal, Breakdown)",
        icon: Award,
        unlocked:
          journalEntries.length > 0 &&
          sessions.length > 0 &&
          !!localStorage.getItem("breakdownEntries"),
      },
      {
        id: "consistency_master",
        title: "Consistency Master",
        description: "Stay active for 30 days",
        icon: Star,
        unlocked: stats.daysActive >= 30,
        progress: Math.min(stats.daysActive, 30),
        target: 30,
      },
    ];

    setAchievements(achievementsList);
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem("accessToken"); // adjust key if different
      if (!token) {
        toast({
          title: "Unauthorized",
          description: "Please log in again to update profile.",
          variant: "destructive",
        });
        return;
      }

      const response = await fetch("http://localhost:8000/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: userInfo.name,
          email: userInfo.email,
          bio: userInfo.bio,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update profile");
      }

      const updatedUser = await response.json();

      // Update state and localStorage
      setUserInfo((prev) => ({
        ...prev,
        name: updatedUser.name,
        email: updatedUser.email,
        bio: updatedUser.bio,
      }));

      localStorage.setItem("userName", updatedUser.name);
      localStorage.setItem("userEmail", updatedUser.email);
      localStorage.setItem("userBio", updatedUser.bio);

      toast({
        title: "Profile updated",
        description: "Your information has been saved successfully.",
      });
      setIsEditing(false);
    } catch (err: any) {
      console.error(err);
      toast({
        title: "Update failed",
        description: err.message || "Something went wrong.",
        variant: "destructive",
      });
    }
  };

  const unlockedAchievements = achievements.filter((a) => a.unlocked);
  const progressAchievements = achievements.filter(
    (a) => !a.unlocked && a.progress !== undefined
  );
  const lockedAchievements = achievements.filter(
    (a) => !a.unlocked && a.progress === undefined
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-card/50">
      {/* Header */}
      <header className="p-4 border-b border-border/50 bg-card/30 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/dashboard")}
              className="text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary to-accent flex items-center justify-center">
                <User className="h-4 w-4 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-semibold">Profile & Insights</h1>
                <p className="text-xs text-muted-foreground">
                  Your wellness journey
                </p>
              </div>
            </div>
          </div>

          <Button
            variant="outline"
            onClick={() => setIsEditing(!isEditing)}
            className="border-border/50 bg-transparent"
          >
            {isEditing ? "Cancel" : "Edit Profile"}
          </Button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto p-6 space-y-6">
        {/* Profile Section */}
        <Card className="card-mindful">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <User className="h-5 w-5 text-primary" />
              <span>Personal Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center space-x-6">
              <div className="relative">
                <div className="w-20 h-20 rounded-full bg-gradient-to-r from-primary to-accent flex items-center justify-center text-2xl font-bold text-white">
                  {userInfo.name.charAt(0) || "U"}
                </div>
                {isEditing && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full p-0"
                  >
                    <Camera className="h-4 w-4" />
                  </Button>
                )}
              </div>

              <div className="flex-1 space-y-4">
                {isEditing ? (
                  <>
                    <Input
                      value={userInfo.name}
                      onChange={(e) =>
                        setUserInfo((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                      placeholder="Full Name"
                      className="bg-input/30 border-border/50"
                    />
                    <Input
                      value={userInfo.email}
                      onChange={(e) =>
                        setUserInfo((prev) => ({
                          ...prev,
                          email: e.target.value,
                        }))
                      }
                      placeholder="Email Address"
                      type="email"
                      className="bg-input/30 border-border/50"
                    />
                  </>
                ) : (
                  <>
                    <div>
                      <h3 className="text-xl font-semibold">
                        {userInfo.name || "Your Name"}
                      </h3>
                      <p className="text-muted-foreground">{userInfo.email}</p>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Member since {userInfo.dateJoined.toLocaleDateString()}
                    </p>
                  </>
                )}
              </div>
            </div>

            {isEditing ? (
              <div className="space-y-4">
                <Textarea
                  value={userInfo.bio}
                  onChange={(e) =>
                    setUserInfo((prev) => ({ ...prev, bio: e.target.value }))
                  }
                  placeholder="Tell us a bit about yourself and your wellness goals..."
                  className="bg-input/30 border-border/50 min-h-[100px]"
                />
                <div className="flex justify-end space-x-2">
                  <Button variant="ghost" onClick={() => setIsEditing(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleSave} className="btn-mindful">
                    Save Changes
                  </Button>
                </div>
              </div>
            ) : (
              userInfo.bio && (
                <p className="text-foreground/80 italic">{userInfo.bio}</p>
              )
            )}
          </CardContent>
        </Card>

        {/* Wellness Stats */}
        <Card className="card-mindful">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-accent" />
              <span>Wellness Insights</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-card/50 rounded-lg">
                <div className="text-2xl font-bold text-accent mb-1">
                  {stats.journalingStreak}
                </div>
                <div className="text-sm text-muted-foreground">Day Streak</div>
              </div>
              <div className="text-center p-4 bg-card/50 rounded-lg">
                <div className="text-2xl font-bold text-primary mb-1">
                  {stats.totalJournalEntries}
                </div>
                <div className="text-sm text-muted-foreground">
                  Journal Entries
                </div>
              </div>
              <div className="text-center p-4 bg-card/50 rounded-lg">
                <div className="text-2xl font-bold text-therapeutic mb-1">
                  {stats.totalSessions}
                </div>
                <div className="text-sm text-muted-foreground">
                  Chat Sessions
                </div>
              </div>
              <div className="text-center p-4 bg-card/50 rounded-lg">
                <div className="text-2xl font-bold text-wellness mb-1">
                  {stats.averageMood.toFixed(1)}
                </div>
                <div className="text-sm text-muted-foreground">Avg Mood</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Achievements */}
        <Card className="card-mindful">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Award className="h-5 w-5 text-wellness" />
              <span>Achievements</span>
              <Badge variant="secondary" className="ml-auto">
                {unlockedAchievements.length}/{achievements.length}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Unlocked Achievements */}
            {unlockedAchievements.length > 0 && (
              <div className="space-y-3">
                <h4 className="font-medium text-sm text-foreground">
                  Unlocked
                </h4>
                <div className="grid gap-3">
                  {unlockedAchievements.map((achievement) => {
                    const IconComponent = achievement.icon;
                    return (
                      <div
                        key={achievement.id}
                        className="flex items-center space-x-4 p-3 bg-accent/10 rounded-lg border border-accent/20 animate-fade-in"
                      >
                        <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
                          <IconComponent className="h-5 w-5 text-accent" />
                        </div>
                        <div className="flex-1">
                          <h5 className="font-medium text-accent">
                            {achievement.title}
                          </h5>
                          <p className="text-sm text-muted-foreground">
                            {achievement.description}
                          </p>
                          {achievement.unlockedAt && (
                            <p className="text-xs text-accent/70 mt-1">
                              Unlocked{" "}
                              {achievement.unlockedAt.toLocaleDateString()}
                            </p>
                          )}
                        </div>
                        <Award className="h-6 w-6 text-accent" />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Progress Achievements */}
            {progressAchievements.length > 0 && (
              <div className="space-y-3">
                <h4 className="font-medium text-sm text-foreground">
                  In Progress
                </h4>
                <div className="grid gap-3">
                  {progressAchievements.map((achievement) => {
                    const IconComponent = achievement.icon;
                    const progressPercent =
                      ((achievement.progress || 0) /
                        (achievement.target || 1)) *
                      100;
                    return (
                      <div
                        key={achievement.id}
                        className="flex items-center space-x-4 p-3 bg-card/50 rounded-lg border border-border/50"
                      >
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                          <IconComponent className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div className="flex-1">
                          <h5 className="font-medium">{achievement.title}</h5>
                          <p className="text-sm text-muted-foreground">
                            {achievement.description}
                          </p>
                          <div className="mt-2 space-y-1">
                            <Progress value={progressPercent} className="h-2" />
                            <p className="text-xs text-muted-foreground">
                              {achievement.progress}/{achievement.target}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Locked Achievements */}
            {lockedAchievements.length > 0 && (
              <div className="space-y-3">
                <h4 className="font-medium text-sm text-muted-foreground">
                  Locked
                </h4>
                <div className="grid gap-3">
                  {lockedAchievements.map((achievement) => {
                    const IconComponent = achievement.icon;
                    return (
                      <div
                        key={achievement.id}
                        className="flex items-center space-x-4 p-3 bg-muted/20 rounded-lg border border-border/30 opacity-60"
                      >
                        <div className="w-10 h-10 rounded-full bg-muted/50 flex items-center justify-center">
                          <IconComponent className="h-5 w-5 text-muted-foreground/60" />
                        </div>
                        <div className="flex-1">
                          <h5 className="font-medium text-muted-foreground">
                            {achievement.title}
                          </h5>
                          <p className="text-sm text-muted-foreground/80">
                            {achievement.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ProfileInsights;
