import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { ArrowLeft, Heart, Lightbulb, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const moodOptions = [
  { value: 'grateful', label: '🙏 Grateful', color: 'wellness' },
  { value: 'happy', label: '😊 Happy', color: 'primary' },
  { value: 'content', label: '😌 Content', color: 'accent' },
  { value: 'neutral', label: '😐 Neutral', color: 'muted' },
  { value: 'anxious', label: '😰 Anxious', color: 'therapeutic' },
  { value: 'stressed', label: '😤 Stressed', color: 'destructive' },
  { value: 'sad', label: '😢 Sad', color: 'muted' },
  { value: 'overwhelmed', label: '🥺 Overwhelmed', color: 'destructive' }
];

const selfCareActivities = [
  'Exercise', 'Meditation', 'Reading', 'Music', 'Nature', 'Social time', 'Hobbies', 'Rest'
];

const MoodCheck = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    overallMood: '',
    energyLevel: [7],
    stressLevel: [4],
    gratitude: '',
    challenges: '',
    selfCare: [] as string[],
  });
  const [suggestions, setSuggestions] = useState<string[]>([]);

  const handleMoodSelect = (mood: string) => {
    setFormData(prev => ({ ...prev, overallMood: mood }));
  };

  const toggleSelfCare = (activity: string) => {
    setFormData(prev => ({
      ...prev,
      selfCare: prev.selfCare.includes(activity)
        ? prev.selfCare.filter(a => a !== activity)
        : [...prev.selfCare, activity]
    }));
  };

  const generateSuggestions = () => {
    const newSuggestions: string[] = [];
    
    if (formData.stressLevel[0] > 6) {
      newSuggestions.push("Try a 5-minute breathing exercise to reduce stress");
      newSuggestions.push("Consider taking a short walk or stretching");
    }
    
    if (formData.energyLevel[0] < 4) {
      newSuggestions.push("Gentle movement or light exercise might help boost energy");
      newSuggestions.push("Check if you're getting enough sleep and nutrition");
    }
    
    if (['anxious', 'overwhelmed', 'stressed'].includes(formData.overallMood)) {
      newSuggestions.push("Ground yourself with the 5-4-3-2-1 technique");
      newSuggestions.push("Consider journaling about your thoughts");
    }
    
    if (['sad', 'neutral'].includes(formData.overallMood)) {
      newSuggestions.push("Reach out to a friend or loved one");
      newSuggestions.push("Do something creative or that brings you joy");
    }
    
    if (formData.selfCare.length === 0) {
      newSuggestions.push("Plan at least one self-care activity for today");
    }

    setSuggestions(newSuggestions);
  };

  const handleSubmit = () => {
    generateSuggestions();
    
    const moodEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      ...formData,
      timestamp: new Date()
    };
    
    // Store mood entry
    const existingEntries = JSON.parse(localStorage.getItem('moodChecks') || '[]');
    localStorage.setItem('moodChecks', JSON.stringify([...existingEntries, moodEntry]));
    
    setCurrentStep(4);
  };

  const selectedMood = moodOptions.find(m => m.value === formData.overallMood);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-card/50">
      {/* Header */}
      <header className="p-4 border-b border-border/50 bg-card/30 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => navigate('/dashboard')}
              className="text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
            <div>
              <h1 className="text-xl font-semibold">Daily Mood Check</h1>
              <p className="text-sm text-muted-foreground">Step {currentStep} of 4</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Heart className="h-5 w-5 text-primary animate-pulse" />
            <span className="text-sm text-primary font-medium">Taking care of yourself</span>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto p-6">
        {/* Step 1: Overall Mood */}
        {currentStep === 1 && (
          <Card className="card-mindful max-w-2xl mx-auto">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">How was your day overall?</CardTitle>
              <p className="text-muted-foreground">Select the mood that best represents your day</p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-3">
                {moodOptions.map((mood) => (
                  <Button
                    key={mood.value}
                    variant={formData.overallMood === mood.value ? "default" : "outline"}
                    className={`h-16 text-left justify-start ${
                      formData.overallMood === mood.value 
                        ? `bg-${mood.color} text-${mood.color}-foreground` 
                        : `border-${mood.color}/30 hover:border-${mood.color}/60`
                    }`}
                    onClick={() => handleMoodSelect(mood.value)}
                  >
                    <span className="text-lg">{mood.label}</span>
                  </Button>
                ))}
              </div>
              
              <Button
                onClick={() => setCurrentStep(2)}
                disabled={!formData.overallMood}
                className="w-full btn-mindful h-12 text-lg"
              >
                Continue
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Energy and Stress Levels */}
        {currentStep === 2 && (
          <Card className="card-mindful max-w-2xl mx-auto">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">Energy & Stress Levels</CardTitle>
              <p className="text-muted-foreground">Help us understand how you're feeling physically</p>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-3 block">
                    Energy Level: {formData.energyLevel[0]}/10
                  </label>
                  <Slider
                    value={formData.energyLevel}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, energyLevel: value }))}
                    max={10}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>Very low</span>
                    <span>Very high</span>
                  </div>
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-3 block">
                    Stress Level: {formData.stressLevel[0]}/10
                  </label>
                  <Slider
                    value={formData.stressLevel}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, stressLevel: value }))}
                    max={10}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>Very calm</span>
                    <span>Very stressed</span>
                  </div>
                </div>
              </div>
              
              <Button
                onClick={() => setCurrentStep(3)}
                className="w-full btn-mindful h-12 text-lg"
              >
                Continue
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Reflection Questions */}
        {currentStep === 3 && (
          <Card className="card-mindful max-w-2xl mx-auto">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">Daily Reflection</CardTitle>
              <p className="text-muted-foreground">Take a moment to reflect on your day</p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">What are you grateful for today?</label>
                <Textarea
                  value={formData.gratitude}
                  onChange={(e) => setFormData(prev => ({ ...prev, gratitude: e.target.value }))}
                  placeholder="Even small things count... a good meal, a text from a friend, a moment of peace..."
                  className="bg-input/30 border-border/50 focus:border-primary rounded-xl"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">What challenges did you face? (Optional)</label>
                <Textarea
                  value={formData.challenges}
                  onChange={(e) => setFormData(prev => ({ ...prev, challenges: e.target.value }))}
                  placeholder="Sharing challenges can help process them..."
                  className="bg-input/30 border-border/50 focus:border-primary rounded-xl"
                />
              </div>
              
              <div className="space-y-3">
                <label className="text-sm font-medium">Self-care activities today:</label>
                <div className="grid grid-cols-2 gap-2">
                  {selfCareActivities.map((activity) => (
                    <Button
                      key={activity}
                      variant={formData.selfCare.includes(activity) ? "default" : "outline"}
                      size="sm"
                      onClick={() => toggleSelfCare(activity)}
                      className={formData.selfCare.includes(activity) ? "bg-wellness text-wellness-foreground" : ""}
                    >
                      {formData.selfCare.includes(activity) && <CheckCircle className="h-3 w-3 mr-1" />}
                      {activity}
                    </Button>
                  ))}
                </div>
              </div>
              
              <Button
                onClick={handleSubmit}
                className="w-full btn-mindful h-12 text-lg"
              >
                Complete Check-in
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Step 4: Results & Suggestions */}
        {currentStep === 4 && (
          <div className="max-w-2xl mx-auto space-y-6">
            <Card className="card-mindful text-center">
              <CardHeader>
                <CardTitle className="text-2xl text-primary">Check-in Complete!</CardTitle>
                <p className="text-muted-foreground">Thank you for taking time to check in with yourself</p>
              </CardHeader>
              <CardContent className="space-y-4">
                {selectedMood && (
                  <div className="p-4 bg-primary/10 rounded-xl">
                    <p className="text-lg">Today's mood: <span className="font-semibold">{selectedMood.label}</span></p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Energy: {formData.energyLevel[0]}/10 • Stress: {formData.stressLevel[0]}/10
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {suggestions.length > 0 && (
              <Card className="card-mindful">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Lightbulb className="h-5 w-5 text-accent" />
                    <span>Personalized Suggestions</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {suggestions.map((suggestion, index) => (
                    <div key={index} className="p-3 bg-accent/10 rounded-lg border border-accent/20">
                      <p className="text-sm">{suggestion}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            <div className="flex space-x-4">
              <Button
                onClick={() => navigate('/journal')}
                variant="outline"
                className="flex-1 border-accent/50 text-accent hover:bg-accent/10"
              >
                Write in Journal
              </Button>
              <Button
                onClick={() => navigate('/dashboard')}
                className="flex-1 btn-mindful"
              >
                Back to Dashboard
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MoodCheck;