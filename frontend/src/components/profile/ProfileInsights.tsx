import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  ArrowLeft,
  User,
  Camera,
  Award,
  TrendingUp,
  Calendar,
  MessageCircle,
  BookOpen,
  Target,
  Star,
  Save,
  Trash2,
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
  const [isLoading, setIsLoading] = useState(true);
  const [userInfo, setUserInfo] = useState({
    id: "",
    name: "",
    email: "",
    username: "",
    bio: "",
    dateJoined: new Date(),
    avatar: "",
    role: "User",
  });
  const [editFormData, setEditFormData] = useState({
    name: "",
    email: "",
    username: "",
    bio: "",
    password: "",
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
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  useEffect(() => {
    if (userInfo.name) {
      calculateStats();
      initializeAchievements();
    }
  }, [userInfo.name]);

  const fetchProfile = async () => {
    try {
      setIsLoading(true);
      
      // Check multiple possible localStorage key names
      const token = 
        localStorage.getItem("access_token") || 
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");
      
      const userId = 
        localStorage.getItem("user_id") || 
        localStorage.getItem("userId") ||
        localStorage.getItem("id");

      console.log("🔍 Debug - Token:", token ? "Found" : "Missing");
      console.log("🔍 Debug - User ID:", userId);
      console.log("🔍 Debug - All localStorage keys:", Object.keys(localStorage));

      if (!token || !userId) {
        console.error("❌ Missing credentials");
        toast({
          title: "Authentication Required",
          description: "Please log in to view your profile",
          variant: "destructive",
        });
        setTimeout(() => navigate("/login"), 1500);
        return;
      }

      console.log("📡 Fetching profile from:", `http://127.0.0.1:8000/users/${userId}`);

      const res = await fetch(`http://127.0.0.1:8000/users/${userId}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      console.log("📨 Response status:", res.status);

      if (!res.ok) {
        if (res.status === 401) {
          console.error("❌ Unauthorized - Invalid token");
          toast({
            title: "Session expired",
            description: "Please log in again",
            variant: "destructive",
          });
          localStorage.clear();
          setTimeout(() => navigate("/login"), 1500);
          return;
        }
        
        const errorText = await res.text();
        console.error("❌ API Error:", errorText);
        throw new Error(`Failed to fetch profile: ${res.status}`);
      }

      const data = await res.json();
      console.log("✅ Profile data received:", data);

      let dateJoined = new Date();
      if (data.created_at || data.date_joined) {
        const parsedDate = new Date(data.created_at || data.date_joined);
        if (!isNaN(parsedDate.getTime())) {
          dateJoined = parsedDate;
        }
      }

      const profileData = {
        id: data.id,
        name: data.name || "User",
        email: data.email || "",
        username: data.username || "",
        bio: data.bio || "No bio set yet",
        dateJoined: dateJoined,
        avatar: data.avatar || "",
        role: data.role || "User",
      };

      console.log("✅ Setting profile data:", profileData);
      setUserInfo(profileData);
      setEditFormData({
        name: profileData.name,
        email: profileData.email,
        username: profileData.username,
        bio: profileData.bio === "No bio set yet" ? "" : profileData.bio,
        password: "",
      });
      
      setIsLoading(false);
    } catch (err: any) {
      console.error("❌ Profile fetch error:", err);
      setIsLoading(false);
      toast({
        title: "Error Loading Profile",
        description: err.message || "Failed to load profile. Please try again.",
        variant: "destructive",
      });
      // Don't navigate away on error, let user retry
    }
  };

  // Update the loading check at the bottom
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-card/50">
        <Card className="p-6 shadow-md">
          <CardHeader>
            <CardTitle>Loading Profile...</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              <p className="text-sm text-muted-foreground">Please wait...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // If not loading but no user data, show error
  if (!isLoading && !userInfo.name) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-card/50">
        <Card className="p-6 shadow-md max-w-md">
          <CardHeader>
            <CardTitle className="text-destructive">Failed to Load Profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              We couldn't load your profile. Please check the console for details.
            </p>
            <div className="flex gap-2">
              <Button onClick={fetchProfile} className="flex-1">
                Retry
              </Button>
              <Button 
                variant="outline" 
                onClick={() => navigate("/dashboard")}
                className="flex-1"
              >
                Back to Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }
  // const fetchProfile = async () => {
  //   try {
  //     const token = localStorage.getItem("access_token");
  //     const userId = localStorage.getItem("user_id");

  //     if (!token || !userId) {
  //       toast({
  //         title: "Error",
  //         description: "Please log in again",
  //         variant: "destructive",
  //       });
  //       navigate("/login");
  //       return;
  //     }

  //     const res = await fetch(`http://127.0.0.1:8000/users/${userId}`, {
  //       method: "GET",
  //       headers: {
  //         Authorization: `Bearer ${token}`,
  //       },
  //     });

  //     if (!res.ok) throw new Error("Failed to fetch profile");

  //     const data = await res.json();

  //     let dateJoined = new Date();
  //     if (data.created_at || data.date_joined) {
  //       const parsedDate = new Date(data.created_at || data.date_joined);
  //       if (!isNaN(parsedDate.getTime())) {
  //         dateJoined = parsedDate;
  //       }
  //     }

  //     const profileData = {
  //       id: data.id,
  //       name: data.name || "User",
  //       email: data.email || "",
  //       username: data.username || "",
  //       bio: data.bio || "No bio set yet",
  //       dateJoined: dateJoined,
  //       avatar: data.avatar || "",
  //       role: data.role || "User",
  //     };

  //     setUserInfo(profileData);
  //     setEditFormData({
  //       name: profileData.name,
  //       email: profileData.email,
  //       username: profileData.username,
  //       bio: profileData.bio === "No bio set yet" ? "" : profileData.bio,
  //       password: "",
  //     });
  //   } catch (err) {
  //     console.error("Profile fetch error:", err);
  //     toast({
  //       title: "Error",
  //       description: "Failed to load profile",
  //       variant: "destructive",
  //     });
  //   }
  // };

  const calculateStats = () => {
    const journalEntries = JSON.parse(
      localStorage.getItem("journalEntries") || "[]"
    );
    const sessions = Object.keys(localStorage).filter((key) =>
      key.startsWith("session_")
    );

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
      averageMood: 7.2,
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

  const handleEditToggle = () => {
    if (isEditing) {
      // Reset form if canceling
      setEditFormData({
        name: userInfo.name,
        email: userInfo.email,
        username: userInfo.username,
        bio: userInfo.bio === "No bio set yet" ? "" : userInfo.bio,
        password: "",
      });
    }
    setIsEditing(!isEditing);
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("access_token");
      const userId = localStorage.getItem("user_id");

      if (!token || !userId) {
        toast({
          title: "Unauthorized",
          description: "Please log in again to update profile.",
          variant: "destructive",
        });
        navigate("/login");
        return;
      }

      // Prepare update data
      const updateData: any = {};

      if (editFormData.name && editFormData.name !== userInfo.name) {
        updateData.name = editFormData.name;
      }
      if (editFormData.email && editFormData.email !== userInfo.email) {
        updateData.email = editFormData.email;
      }
      if (editFormData.username && editFormData.username !== userInfo.username) {
        updateData.username = editFormData.username;
      }
      if (editFormData.bio !== undefined) {
        updateData.bio = editFormData.bio;
      }
      if (editFormData.password && editFormData.password.trim() !== "") {
        updateData.password = editFormData.password;
      }

      const response = await fetch(`http://127.0.0.1:8000/users/${userId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to update profile");
      }

      const updatedUser = await response.json();

      // Update state
      setUserInfo((prev) => ({
        ...prev,
        name: updatedUser.name || prev.name,
        email: updatedUser.email || prev.email,
        username: updatedUser.username || prev.username,
        bio: updatedUser.bio || prev.bio,
      }));

      localStorage.setItem("userName", updatedUser.name);

      toast({
        title: "Profile updated",
        description: "Your information has been saved successfully.",
      });

      setIsEditing(false);
      setEditFormData((prev) => ({ ...prev, password: "" }));
    } catch (err: any) {
      console.error("Update error:", err);
      toast({
        title: "Update failed",
        description: err.message || "Something went wrong.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      const token = localStorage.getItem("access_token");
      const userId = localStorage.getItem("user_id");

      if (!token || !userId) {
        toast({
          title: "Unauthorized",
          description: "Please log in again",
          variant: "destructive",
        });
        navigate("/login");
        return;
      }

      const response = await fetch(`http://127.0.0.1:8000/users/${userId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 204 || response.ok) {
        toast({
          title: "Account Deleted",
          description: "Your account has been permanently deleted. Take care!",
        });

        // Clear all data
        localStorage.clear();

        // Redirect to home
        setTimeout(() => {
          navigate("/");
        }, 1500);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to delete account");
      }
    } catch (err: any) {
      console.error("Delete error:", err);
      toast({
        title: "Deletion failed",
        description: err.message || "Something went wrong.",
        variant: "destructive",
      });
    }
  };

  if (!userInfo.name) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-6 shadow-md">
          <CardHeader>
            <CardTitle>Loading Profile...</CardTitle>
          </CardHeader>
        </Card>
      </div>
    );
  }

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
            onClick={handleEditToggle}
            disabled={loading}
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
                  {(editFormData.name || userInfo.name).charAt(0).toUpperCase() || "U"}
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
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-muted-foreground">
                        Full Name
                      </label>
                      <Input
                        value={editFormData.name}
                        onChange={(e) =>
                          setEditFormData((prev) => ({
                            ...prev,
                            name: e.target.value,
                          }))
                        }
                        placeholder="Full Name"
                        className="bg-input/30 border-border/50"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-muted-foreground">
                        Username
                      </label>
                      <Input
                        value={editFormData.username}
                        onChange={(e) =>
                          setEditFormData((prev) => ({
                            ...prev,
                            username: e.target.value,
                          }))
                        }
                        placeholder="Username"
                        className="bg-input/30 border-border/50"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-muted-foreground">
                        Email Address
                      </label>
                      <Input
                        value={editFormData.email}
                        onChange={(e) =>
                          setEditFormData((prev) => ({
                            ...prev,
                            email: e.target.value,
                          }))
                        }
                        placeholder="Email Address"
                        type="email"
                        className="bg-input/30 border-border/50"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <h3 className="text-xl font-semibold">
                        {userInfo.name || "Your Name"}
                      </h3>
                      <p className="text-muted-foreground">
                        @{userInfo.username}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {userInfo.email}
                      </p>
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
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">
                    Bio
                  </label>
                  <Textarea
                    value={editFormData.bio}
                    onChange={(e) =>
                      setEditFormData((prev) => ({
                        ...prev,
                        bio: e.target.value,
                      }))
                    }
                    placeholder="Tell us a bit about yourself and your wellness goals..."
                    className="bg-input/30 border-border/50 min-h-[100px]"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">
                    New Password (optional)
                  </label>
                  <Input
                    type="password"
                    value={editFormData.password}
                    onChange={(e) =>
                      setEditFormData((prev) => ({
                        ...prev,
                        password: e.target.value,
                      }))
                    }
                    placeholder="Leave blank to keep current password"
                    className="bg-input/30 border-border/50"
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-border/50">
                  <div className="flex gap-2 flex-1">
                    <Button
                      variant="ghost"
                      onClick={handleEditToggle}
                      disabled={loading}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleSave}
                      disabled={loading}
                      className="btn-therapeutic flex-1"
                    >
                      <Save className="h-4 w-4 mr-2" />
                      {loading ? "Saving..." : "Save Changes"}
                    </Button>
                  </div>

                  {/* Delete Account Dialog */}
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="destructive"
                        className="sm:w-auto"
                        disabled={loading}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete Account
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>
                          Are you absolutely sure?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently
                          delete your account and remove all your data including
                          journal entries, chat sessions, and progress tracking
                          from our servers.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={handleDeleteAccount}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Yes, Delete My Account
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            ) : (
              userInfo.bio &&
              userInfo.bio !== "No bio set yet" && (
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

        {/* Achievements - Keep your existing code */}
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
