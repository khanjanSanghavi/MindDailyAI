import React, { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import SplashScreen from "./components/SplashScreen";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./components/Dashboard";
import ChatInterface from "./components/chat/ChatInterface";
import BreakdownBox from "./components/QuickRehab/BreakdownBox";
import BreakdownLibrary from "./components/QuickRehab/BreakdownLibrary";
import JournalInterface from "./components/journal/JournalInterface";
import JournalLibrary from "./components/journal/JournalLibrary";
import MoodCheck from "./components/MoodCheck";
import ProfileInsights from "./components/profile/ProfileInsights";
import Psychologist_Dashboard from "./components/Psychologist_Dashboard";
import ProfileSettings from "./components/ProfileSettings";
import { initializeTestData } from "./utils/testData";


const queryClient = new QueryClient();

const App = () => {
  // Initialize test data on app load
  useEffect(() => {
    initializeTestData();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<SplashScreen />} />
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/chat" element={<ChatInterface />} />
            <Route path="/journal" element={<JournalInterface />} />
            <Route path="/journal-library" element={<JournalLibrary />} />
            <Route path="/breakdown" element={<BreakdownBox />} />
            <Route path="/breakdown-library" element={<BreakdownLibrary />} />
            <Route path="/mood-check" element={<MoodCheck />} />
            <Route path="/profile" element={<ProfileInsights />} />
            <Route path="/PsychologistDashboard" element={<Psychologist_Dashboard/>}/>
            <Route path="/profile-settings" element={<ProfileSettings />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
