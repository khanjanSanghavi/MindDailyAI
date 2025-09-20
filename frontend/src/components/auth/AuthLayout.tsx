import React from 'react';
import { Link } from 'react-router-dom';
import mindDailyLogo from '@/assets/minddaily-logo.png';

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
  footerText: string;
  footerLink: string;
  footerLinkText: string;
}

const AuthLayout = ({ children, title, subtitle, footerText, footerLink, footerLinkText }: AuthLayoutProps) => {
  return (
    <div className="min-h-screen flex">
      {/* Left side - Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-8">
          {/* Logo */}
          <div className="text-center">
            <img 
              src={mindDailyLogo} 
              alt="MindDaily" 
              className="w-16 h-16 mx-auto mb-4 breathe"
            />
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              MindDaily
            </h1>
          </div>
          
          {/* Header */}
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-semibold text-foreground">{title}</h2>
            <p className="text-muted-foreground">{subtitle}</p>
          </div>
          
          {/* Form Content */}
          <div className="card-mindful p-8 rounded-2xl">
            {children}
          </div>
          
          {/* Footer */}
          <div className="text-center">
            <p className="text-muted-foreground">
              {footerText}{' '}
              <Link 
                to={footerLink} 
                className="text-primary hover:text-primary-glow font-medium transition-colors"
              >
                {footerLinkText}
              </Link>
            </p>
          </div>
        </div>
      </div>
      
      {/* Right side - Mindful background */}
      <div className="hidden lg:flex flex-1 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-accent/20 to-therapeutic/20" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,0,0,0)_0%,rgba(0,0,0,0.3)_100%)]" />
        
        {/* Floating elements */}
        <div className="absolute top-1/4 left-1/4 w-32 h-32 rounded-full bg-primary/30 blur-xl animate-pulse" />
        <div className="absolute top-3/4 right-1/4 w-24 h-24 rounded-full bg-accent/30 blur-xl animate-pulse" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 w-16 h-16 rounded-full bg-therapeutic/40 blur-lg breathe-slow" />
        
        <div className="flex items-center justify-center w-full z-10">
          <div className="text-center space-y-6 p-12">
            <h3 className="text-4xl font-bold text-foreground/90">
              Welcome to your
              <br />
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                mindful journey
              </span>
            </h3>
            <p className="text-lg text-muted-foreground max-w-md">
              Join thousands who have found peace, clarity, and support through MindDaily's therapeutic platform.
            </p>
            <div className="flex justify-center space-x-8 pt-8">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">24/7</div>
                <div className="text-sm text-muted-foreground">Support</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-accent">Safe</div>
                <div className="text-sm text-muted-foreground">Environment</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-therapeutic">Personal</div>
                <div className="text-sm text-muted-foreground">Journey</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;