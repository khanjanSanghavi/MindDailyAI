import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Eye, EyeOff, UserCheck, Stethoscope } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import axios from "axios";


const RegisterForm = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: '',
    terms: false
  });
  const [loading, setLoading] = useState(false);

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);
   
  if(formData.role == "User"){

      try {
      await axios.post("http://127.0.0.1:8000/users/signup", {
      name: formData.name,
      email: formData.email,
      password: formData.password,
    });

    toast({
      title: "Account created successfully",
      description: `Welcome, ${formData.name}! Please login with your credentials.`,
    });

    // Redirect to login page after successful signup
    navigate("/login");
  } catch (err: any) {
    toast({
      title: "Registration failed",
      description: err.response?.data?.detail || "Something went wrong",
      variant: "destructive",
    });
  } finally {
    setLoading(false);
  }
  }
  else{
    try {
      await axios.post("http://127.0.0.1:8000/psychologist/signup",{
          name: formData.name,
          email: formData.email,
          password: formData.password
      })

      toast({
      title: "Account created successfully",
      description: `Welcome, ${formData.name}! Please login with your credentials.`,
    });
    navigate("/login")
    } catch (err: any) {
      toast({
      title: "Registration failed",
      description: err.response?.data?.detail || "Something went wrong",
      variant: "destructive",
    });
    }
  }


};



  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Name Field */}
      <div className="space-y-2">
        <Label htmlFor="name" className="text-foreground font-medium">Full Name</Label>
        <Input
          id="name"
          type="text"
          value={formData.name}
          onChange={(e) => handleInputChange('name', e.target.value)}
          className="h-12 bg-input/50 border-border/50 focus:border-primary rounded-xl"
          placeholder="Enter your full name"
          required
        />
      </div>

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

      {/* Password Field */}
      <div className="space-y-2">
        <Label htmlFor="password" className="text-foreground font-medium">Password</Label>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? 'text' : 'password'}
            value={formData.password}
            onChange={(e) => handleInputChange('password', e.target.value)}
            className="h-12 bg-input/50 border-border/50 focus:border-primary rounded-xl pr-12"
            placeholder="Create a strong password"
            minLength={8}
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

      {/* Terms Checkbox */}
      <div className="flex items-center space-x-2">
        <Checkbox
          id="terms"
          checked={formData.terms}
          onCheckedChange={(checked) => handleInputChange('terms', checked === true)}
          className="border-border data-[state=checked]:bg-primary"
        />
        <Label htmlFor="terms" className="text-sm text-muted-foreground cursor-pointer">
          I agree to the{' '}
          <span className="text-primary hover:text-primary-glow cursor-pointer">
            Terms and Conditions
          </span>{' '}
          and{' '}
          <span className="text-primary hover:text-primary-glow cursor-pointer">
            Privacy Policy
          </span>
        </Label>
      </div>

      {/* Submit Button */}
      <Button
        type="submit"
        disabled={!formData.name || !formData.email || !formData.password || !formData.role || !formData.terms || loading}
        className="w-full h-12 btn-mindful text-lg font-semibold"
      >
        {loading ? (
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
            <span>Creating Account...</span>
          </div>
        ) : (
          'Create Account'
        )}
      </Button>
    </form>
  );
};

export default RegisterForm;