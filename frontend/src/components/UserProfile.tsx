import { useEffect, useState } from "react";
import {
  User,
  Calendar,
  MapPin,
  Phone,
  Award,
  LogOut,
  Trash2,
  Edit,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate } from "react-router-dom";

interface UserData {
  username: string;
  name: string;
  email: string;
  phone?: string;
  location?: string;
  bio?: string;
  join_date?: string;
  streak?: number;
  total_sessions?: number;
}

export function UserProfile() {
  const [user, setUser] = useState<UserData | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<UserData | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem("loggedInUser");
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      setFormData(parsedUser);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("loggedInUser");
    alert("🚪 Logged out successfully");
    navigate("/login");
  };

  const handleDelete = () => {
    if (
      window.confirm(
        "⚠️ Are you sure you want to delete your account? This action cannot be undone."
      )
    ) {
      localStorage.removeItem("user");
      localStorage.removeItem("loggedInUser");
      alert("🗑️ Account deleted successfully");
      navigate("/signup");
    }
  };

  const handleSave = () => {
    if (!formData) return;
    localStorage.setItem("loggedInUser", JSON.stringify(formData));
    localStorage.setItem("user", JSON.stringify(formData)); // keep both in sync
    setUser(formData);
    setIsEditing(false);
    alert("✅ Profile updated successfully");
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!formData) return;
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full wellness-gradient text-white"
        >
          <User className="w-5 h-5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            User Profile
          </DialogTitle>
        </DialogHeader>

        {user ? (
          <div className="space-y-4">
            {isEditing ? (
              <div className="space-y-3">
                <div>
                  <Label>Name</Label>
                  <Input
                    name="name"
                    value={formData?.name || ""}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input
                    name="email"
                    value={formData?.email || ""}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <Label>Phone</Label>
                  <Input
                    name="phone"
                    value={formData?.phone || ""}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <Label>Location</Label>
                  <Input
                    name="location"
                    value={formData?.location || ""}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <Label>Bio</Label>
                  <Input
                    name="bio"
                    value={formData?.bio || ""}
                    onChange={handleChange}
                  />
                </div>

                <div className="flex justify-between mt-4">
                  <Button onClick={handleSave} className="text-sm">
                    Save
                  </Button>
                  <Button
                    onClick={() => setIsEditing(false)}
                    variant="outline"
                    className="text-sm"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <Card className="p-4 space-y-2 bg-muted/30">
                  <p className="text-lg font-medium">{user.name}</p>
                  <p className="text-sm text-muted-foreground">@{user.username}</p>
                  <p className="text-sm text-muted-foreground">{user.email}</p>
                  {user.bio && (
                    <p className="text-sm italic">"{user.bio}"</p>
                  )}
                </Card>

                <div className="grid grid-cols-1 gap-3">
                  {user.phone && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Phone className="w-4 h-4" />
                      {user.phone}
                    </div>
                  )}
                  {user.location && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="w-4 h-4" />
                      {user.location}
                    </div>
                  )}
                  {user.join_date && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="w-4 h-4" />
                      Joined {new Date(user.join_date).toLocaleDateString()}
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Award className="w-4 h-4" />
                    Streak: {user.streak ?? 0} days | Sessions:{" "}
                    {user.total_sessions ?? 0}
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex justify-between mt-4">
                  <Button
                    onClick={() => setIsEditing(true)}
                    variant="secondary"
                    className="flex items-center gap-2 text-sm"
                  >
                    <Edit className="w-4 h-4" />
                    Edit
                  </Button>

                  <Button
                    onClick={handleLogout}
                    variant="outline"
                    className="flex items-center gap-2 text-sm"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </Button>

                  <Button
                    onClick={handleDelete}
                    variant="destructive"
                    className="flex items-center gap-2 text-sm"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </Button>
                </div>
              </>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No user data available</p>
        )}
      </DialogContent>
    </Dialog>
  );
}
