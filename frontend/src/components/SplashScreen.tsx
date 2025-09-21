import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import mindDailyLogo from '@/assets/minddaily-logo.png';

const SplashScreen = () => {
  const navigate = useNavigate();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-background via-card to-secondary/20" />
      
      {/* Animated background elements */}
      <div className="absolute top-20 left-20 w-32 h-32 rounded-full bg-primary/10 blur-xl animate-pulse" />
      <div className="absolute bottom-40 right-20 w-24 h-24 rounded-full bg-accent/10 blur-xl animate-pulse" style={{ animationDelay: '1s' }} />
      <div className="absolute top-1/3 right-1/3 w-16 h-16 rounded-full bg-therapeutic/10 blur-lg animate-pulse" style={{ animationDelay: '2s' }} />
      
      <div className={`relative z-10 text-center space-y-8 transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        {/* Logo */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-primary to-accent opacity-20 blur-2xl rounded-full animate-pulse" />
          <img 
            src={mindDailyLogo} 
            alt="MindDaily Logo" 
            className="w-32 h-32 mx-auto relative z-10 drop-shadow-2xl breathe-slow"
          />
        </div>
        
        {/* Brand Name */}
        <div className="space-y-2">
          <h1 className="text-6xl font-bold bg-gradient-to-r from-primary via-accent to-therapeutic bg-clip-text text-transparent">
            MindDaily
          </h1>
          <p className="text-xl text-muted-foreground font-light">
            Your mindful companion for mental wellness
          </p>
        </div>
        
        {/* Tagline */}
        <div className="max-w-md mx-auto">
          <p className="text-foreground/80 text-lg leading-relaxed">
            Connect with <span className="text-primary font-semibold">MindTwin</span>, 
            journal your thoughts, and find peace in your daily routine
          </p>
        </div>
        
        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-8">
          <Button 
            onClick={() => navigate('/register')}
            size="lg"
            className="btn-mindful w-48 h-12 text-lg font-semibold"
          >
            Get Started
          </Button>
          <Button 
            variant="outline" 
            onClick={() => navigate('/login')}
            size="lg"
            className="w-48 h-12 text-lg border-primary/30 hover:border-primary/60 bg-transparent backdrop-blur-sm"
          >
            I have an account
          </Button>
        </div>
        
        {/* Features preview */}
        <div className="pt-12 grid grid-cols-3 gap-8 max-w-2xl mx-auto">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-primary/20 flex items-center justify-center mb-3">
              <div className="w-6 h-6 rounded-full bg-primary animate-pulse" />
            </div>
            <p className="text-sm font-medium text-primary">Chat with MindTwin</p>
            <p className="text-xs text-muted-foreground">AI therapeutic companion</p>
          </div>
          <div className="text-center space-y-2">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-accent/20 flex items-center justify-center mb-3">
              <div className="w-6 h-6 rounded bg-accent" />
            </div>
            <p className="text-sm font-medium text-accent">Daily Journal</p>
            <p className="text-xs text-muted-foreground">Track your journey</p>
          </div>
          <div className="text-center space-y-2">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-therapeutic/20 flex items-center justify-center mb-3">
              <div className="w-6 h-6 rounded-full bg-therapeutic breathe" />
            </div>
            <p className="text-sm font-medium text-therapeutic">Breakdown Support</p>
            <p className="text-xs text-muted-foreground">Immediate help available</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SplashScreen;