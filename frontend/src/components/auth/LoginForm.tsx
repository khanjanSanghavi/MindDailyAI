import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Eye, EyeOff, UserCheck, Stethoscope } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import axios from "axios";
import { findSourceMap } from 'module';

const LoginForm = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role:'',
    rememberMe: false
  });
  const [loading, setLoading] = useState(false);

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);

  if(formData.role == "User"){
     try {
      const res = await axios.post("http://localhost:8000/users/login", {
      email: formData.email,
      password: formData.password,
    });

    // Save JWT token in localStorage
    localStorage.setItem("accessToken", res.data.access_token);
    console.log(res);
    localStorage.setItem("userId", res.data.user_id);

    toast({
      title: "Welcome back!",
      description: `Successfully logged in.`,
    });

    navigate("/dashboard"); // redirect after login
  } catch (err: any) {
    toast({
      title: "Login failed",
      description: err.response?.data?.detail || "Invalid credentials",
      variant: "destructive",
    });
  } finally {
    setLoading(false);
  }
  }else{
    try{
      const res = await axios.post("http://127.0.0.1:8000/psychologist/login",{
          email: formData.email,
          password: formData.password
      })

      // Save JWT token in localStorage
    localStorage.setItem("accessToken", res.data.access_token);
    console.log(res);
    localStorage.setItem("psychologistId", res.data.psychologist_id);
    console.log(localStorage.getItem("psychologistId"))

    toast({
      title: "Welcome back!",
      description: `Successfully logged in.`,
    });
      navigate("/PsychologistDashboard")
    }catch(err: any){
      toast({
      title: "Login failed",
      description: err.response?.data?.detail || "Invalid credentials",
      variant: "destructive",
    });
    
    }finally{
      setLoading(false);
    }
  }
 
};



  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Email Field */}
      <div className="space-y-2">
        <Label htmlFor="email" className="text-foreground font-medium">Email Address</Label>
        <Input
          id="email"
          type="email"
          value={formData.email}
          onChange={(e) => handleInputChange('email', e.target.value)}
          className="h-12 bg-input/50 border-border/50 focus:border-primary rounded-xl"
          placeholder="Enter your email"
          required
        />
      </div>

      {/* Role Selection */}
      <div className="space-y-2">
        <Label className="text-foreground font-medium">I am a</Label>
        <Select value={formData.role} onValueChange={(value) => handleInputChange('role', value)}>
          <SelectTrigger className="h-12 bg-input/50 border-border/50 focus:border-primary rounded-xl">
            <SelectValue placeholder="Select your role" />
          </SelectTrigger>
          <SelectContent className="bg-popover border-border rounded-xl">
            <SelectItem value="User" className="rounded-lg">
              <div className="flex items-center space-x-3">
                <UserCheck className="h-4 w-4 text-primary" />
                <div>
                  <div className="font-medium">User</div>
                  <div className="text-xs text-muted-foreground">Seeking mental wellness support</div>
                </div>
              </div>
            </SelectItem>
            <SelectItem value="Psychologist" className="rounded-lg">
              <div className="flex items-center space-x-3">
                <Stethoscope className="h-4 w-4 text-accent" />
                <div>
                  <div className="font-medium">Psychologist</div>
                  <div className="text-xs text-muted-foreground">Professional providing care</div>
                </div>
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Password Field */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="password" className="text-foreground font-medium">Password</Label>
          <Button 
            type="button" 
            variant="ghost" 
            size="sm" 
            className="text-primary hover:text-primary-glow p-0 h-auto"
          >
            Forgot password?
          </Button>
        </div>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? 'text' : 'password'}
            value={formData.password}
            onChange={(e) => handleInputChange('password', e.target.value)}
            className="h-12 bg-input/50 border-border/50 focus:border-primary rounded-xl pr-12"
            placeholder="Enter your password"
            required
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="absolute right-2 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {/* Remember Me */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Checkbox
            id="remember"
            checked={formData.rememberMe}
            onCheckedChange={(checked) => handleInputChange('rememberMe', checked === true)}
            className="border-border data-[state=checked]:bg-primary"
          />
          <Label htmlFor="remember" className="text-sm text-muted-foreground cursor-pointer">
            Remember me
          </Label>
        </div>
      </div>

      {/* Submit Button */}
      <Button
        type="submit"
        disabled={!formData.email || !formData.password || loading}
        className="w-full h-12 btn-mindful text-lg font-semibold"
      >
        {loading ? (
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
            <span>Signing In...</span>
          </div>
        ) : (
          'Sign In'
        )}
      </Button>

      {/* Demo Info */}
      <div className="mt-6 p-4 bg-muted/30 rounded-xl border border-border/30">
        <p className="text-xs text-muted-foreground text-center">
          <strong>Demo Mode:</strong> Use any email and password to login.<br />
          Use email containing "admin" or "psychologist" for admin access.
        </p>
      </div>
    </form>
  );
};

export default LoginForm;