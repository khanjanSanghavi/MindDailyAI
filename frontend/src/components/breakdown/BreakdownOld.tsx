import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  Heart,
  Mic,
  MicOff,
  Wind,
  Brain,
  Zap,
  CloudRain,
  AlertTriangle,
  MessageSquare,
  Library,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import VoiceRecorder from "@/components/VoiceRecorder";

interface BreakdownEntry {
  id: string;
  scenario: string;
  content: string;
  intensity: string;
  timestamp: Date;
  voiceNote?: string;
  copingUsed: string[];
}

const breakdownScenarios = [
  {
    id: "panic_attack",
    title: "Panic Attack",
    description: "Sudden overwhelming fear or anxiety",
    icon: AlertTriangle,
    color: "destructive",
    questions: [
      "Can you name 5 things you can see around you right now?",
      "What's one safe thing you can touch or hold?",
      "Remember: This feeling will pass. You are safe.",
    ],
    suggestions: [
      { type: "breathing", text: "4-7-8 Breathing Exercise" },
      { type: "grounding", text: "5-4-3-2-1 Grounding Technique" },
      { type: "affirmation", text: "Calming Affirmations" },
    ],
  },
  {
    id: "anxiety_spike",
    title: "Anxiety Spike",
    description: "Racing thoughts and worry",
    icon: Brain,
    color: "therapeutic",
    questions: [
      "What specifically is making you feel anxious right now?",
      "Is this something you can control or influence?",
      "What would you tell a friend in this situation?",
    ],
    suggestions: [
      { type: "breathing", text: "Box Breathing" },
      { type: "writing", text: "Write Your Worries" },
      { type: "movement", text: "Gentle Movement" },
    ],
  },
  {
    id: "sudden_sadness",
    title: "Sudden Sadness",
    description: "Overwhelming feelings of sadness or grief",
    icon: CloudRain,
    color: "accent",
    questions: [
      "It's okay to feel sad. What might have triggered this feeling?",
      "What's one small thing that usually comforts you?",
      "Remember: Your feelings are valid and temporary.",
    ],
    suggestions: [
      { type: "comfort", text: "Self-Comfort Techniques" },
      { type: "expression", text: "Express Through Words" },
      { type: "connection", text: "Reach Out for Support" },
    ],
  },
  {
    id: "overwhelming_stress",
    title: "Overwhelming Stress",
    description: "Feeling completely overwhelmed",
    icon: Zap,
    color: "primary",
    questions: [
      "What's the most urgent thing on your mind right now?",
      "Can you break this down into smaller, manageable steps?",
      "What's one thing you can let go of today?",
    ],
    suggestions: [
      { type: "organization", text: "Priority Setting" },
      { type: "breathing", text: "Stress Relief Breathing" },
      { type: "boundary", text: "Setting Boundaries" },
    ],
  },
];

const affirmations = [
  "I am safe in this moment",
  "This feeling is temporary and will pass",
  "I have overcome challenges before and I can do it again",
  "I am worthy of love and compassion",
  "I choose peace over anxiety",
  "I am grounded, centered, and calm",
];

const BreakdownBox = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [entries, setEntries] = useState<BreakdownEntry[]>([]);
  const [selectedScenario, setSelectedScenario] = useState<
    (typeof breakdownScenarios)[0] | null
  >(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [content, setContent] = useState("");
  const [intensity, setIntensity] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isBreathing, setIsBreathing] = useState(false);
  const [breathingPhase, setBreathingPhase] = useState("inhale");
  const [breathingCount, setBreathingCount] = useState(4);
  const [showAffirmations, setShowAffirmations] = useState(false);
  const [currentAffirmation, setCurrentAffirmation] = useState(0);
  const [showFreeWrite, setShowFreeWrite] = useState(false);

  // Load entries on mount
  useEffect(() => {
    const savedEntries = localStorage.getItem("breakdownEntries");
    if (savedEntries) {
      const parsed = JSON.parse(savedEntries).map((entry: any) => ({
        ...entry,
        timestamp: new Date(entry.timestamp),
      }));
      setEntries(parsed);
    }
  }, []);

  // Breathing animation controller
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isBreathing) {
      interval = setInterval(() => {
        setBreathingCount((prev) => {
          if (prev <= 1) {
            setBreathingPhase((current) => {
              switch (current) {
                case "inhale":
                  return "hold";
                case "hold":
                  return "exhale";
                case "exhale":
                  return "inhale";
                default:
                  return "inhale";
              }
            });
            return breathingPhase === "inhale"
              ? 4
              : breathingPhase === "hold"
              ? 7
              : 8;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isBreathing, breathingPhase]);

  const handleSave = () => {
    const entry: BreakdownEntry = {
      id: Date.now().toString(),
      scenario: selectedScenario?.id || "free_write",
      content,
      intensity,
      timestamp: new Date(),
      voiceNote: isRecording ? `voice_${Date.now()}.mp3` : undefined,
      copingUsed: [
        ...(isBreathing ? ["Breathing"] : []),
        ...(showAffirmations ? ["Affirmations"] : []),
        ...(isRecording ? ["Voice Note"] : []),
      ],
    };

    const updatedEntries = [...entries, entry];
    setEntries(updatedEntries);
    localStorage.setItem("breakdownEntries", JSON.stringify(updatedEntries));

    toast({
      title: "Your feelings have been saved",
      description:
        "You're brave for expressing yourself. Consider reaching out to a professional if you need additional support.",
    });

    // Reset form
    setContent("");
    setIntensity("");
    setSelectedScenario(null);
    setShowFreeWrite(false);
    setCurrentQuestionIndex(0);
    setIsRecording(false);
  };

  const startBreathing = () => {
    setIsBreathing(true);
    setBreathingPhase("inhale");
    setBreathingCount(4);
  };

  const nextAffirmation = () => {
    setCurrentAffirmation((prev) => (prev + 1) % affirmations.length);
  };

  const handleScenarioSelect = (scenario: (typeof breakdownScenarios)[0]) => {
    setSelectedScenario(scenario);
    setCurrentQuestionIndex(0);
  };

  const toggleRecording = () => {
    setIsRecording(!isRecording);
    if (!isRecording) {
      toast({
        title: "Voice recording started",
        description: "Speak freely. Your voice will be saved as a note.",
      });
    } else {
      toast({
        title: "Voice recording stopped",
        description: "Your voice note has been saved.",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-card/50">
      {/* Header */}
      <header className="p-4 border-b border-border/50 bg-card/30 backdrop-blur-sm">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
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
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-therapeutic to-accent flex items-center justify-center">
                <Heart className="h-4 w-4 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-semibold">Breakdown Box</h1>
                <p className="text-xs text-muted-foreground">
                  Safe space for difficult moments
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/breakdown-library")}
              className="text-muted-foreground hover:text-foreground"
            >
              <Library className="h-4 w-4 mr-2" />
              Library
            </Button>
            <span className="text-sm text-therapeutic font-medium">
              You're not alone
            </span>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto p-6 space-y-6">
        {/* Emergency Notice */}
        <Card className="border-destructive/50 bg-destructive/10">
          <CardContent className="p-4">
            <p className="text-sm text-destructive font-medium mb-2">
              🚨 If you're having thoughts of self-harm, please reach out
              immediately:
            </p>
            <div className="text-xs text-destructive/80 space-y-1">
              <div>• Crisis Text Line: Text HOME to 741741</div>
              <div>• National Suicide Prevention Lifeline: 988</div>
              <div>• Emergency Services: 911</div>
            </div>
          </CardContent>
        </Card>

        {!selectedScenario && !showFreeWrite ? (
          /* Scenario Selection */
          <>
            <Card className="card-mindful">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Heart className="h-5 w-5 text-therapeutic" />
                  <span>How are you feeling right now?</span>
                </CardTitle>
                <p className="text-sm text-muted-foreground mt-2">
                  Choose what best describes your current emotional state, or
                  write freely.
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  {breakdownScenarios.map((scenario) => {
                    const IconComponent = scenario.icon;
                    return (
                      <Card
                        key={scenario.id}
                        className="cursor-pointer border-border/50 bg-card/50 hover:bg-card transition-all duration-300 hover:scale-[1.02]"
                        onClick={() => handleScenarioSelect(scenario)}
                      >
                        <CardContent className="p-6 text-center space-y-3">
                          <div className="w-12 h-12 mx-auto rounded-full bg-gradient-to-r from-therapeutic to-accent flex items-center justify-center">
                            <IconComponent className="h-6 w-6 text-white" />
                          </div>
                          <h3 className="font-semibold text-lg">
                            {scenario.title}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {scenario.description}
                          </p>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>

                <div className="pt-4 border-t border-border/30">
                  <Button
                    variant="outline"
                    onClick={() => setShowFreeWrite(true)}
                    className="w-full btn-outline border-border/50 hover:bg-card"
                  >
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Or write freely about what you're experiencing
                  </Button>
                </div>
              </CardContent>
            </Card>
          </>
        ) : (
          /* Selected Scenario or Free Write Interface */
          <Card className="card-mindful">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center space-x-2">
                  {selectedScenario ? (
                    <>
                      {React.createElement(selectedScenario.icon, {
                        className: "h-5 w-5 text-therapeutic",
                      })}
                      <span>{selectedScenario.title}</span>
                    </>
                  ) : (
                    <>
                      <Heart className="h-5 w-5 text-therapeutic" />
                      <span>Free Expression</span>
                    </>
                  )}
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSelectedScenario(null);
                    setShowFreeWrite(false);
                    setCurrentQuestionIndex(0);
                  }}
                  className="text-muted-foreground"
                >
                  ← Choose Different
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Guided Questions */}
              {selectedScenario && (
                <div className="p-4 bg-therapeutic/10 rounded-lg border border-therapeutic/20">
                  <h3 className="font-medium text-therapeutic mb-3">
                    Gentle guidance:
                  </h3>
                  <p className="text-sm text-foreground mb-4">
                    {selectedScenario.questions[currentQuestionIndex]}
                  </p>
                  <div className="flex justify-between items-center">
                    <div className="flex space-x-1">
                      {selectedScenario.questions.map((_, index) => (
                        <div
                          key={index}
                          className={`w-2 h-2 rounded-full ${
                            index === currentQuestionIndex
                              ? "bg-therapeutic"
                              : "bg-therapeutic/30"
                          }`}
                        />
                      ))}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setCurrentQuestionIndex(
                          (prev) =>
                            (prev + 1) % selectedScenario.questions.length
                        )
                      }
                      className="text-therapeutic hover:text-therapeutic/80"
                    >
                      Next Question →
                    </Button>
                  </div>
                </div>
              )}

              {/* Content Input */}
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Express yourself (text or voice)
                  </label>
                  <Textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Take your time. Write about what you're feeling, thinking, or experiencing..."
                    className="min-h-[120px] resize-none bg-input/30 border-border/50 focus:border-therapeutic"
                  />
                </div>

                {/* Voice Recorder */}
                <div className="flex items-center justify-between p-4 bg-card/50 rounded-lg border border-border/30">
                  <div className="flex items-center space-x-3">
                    <div
                      className={`w-3 h-3 rounded-full ${
                        isRecording
                          ? "bg-destructive animate-pulse"
                          : "bg-muted-foreground/30"
                      }`}
                    />
                    <span className="text-sm">
                      {isRecording
                        ? "Recording your voice..."
                        : "Record a voice note"}
                    </span>
                  </div>

                  {/* Call the VoiceRecorder component */}
                  <VoiceRecorder
                    isRecording={isRecording}
                    setIsRecording={setIsRecording}
                    onSave={(audioBlob) => {
                      console.log("Voice note saved:", audioBlob);
                      // here you can update entry state or save to localStorage
                    }}
                  />
                </div>

                {/* Intensity Level */}
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    How intense is this feeling? (1-10)
                  </label>
                  <Select value={intensity} onValueChange={setIntensity}>
                    <SelectTrigger className="bg-input/30 border-border/50 focus:border-therapeutic">
                      <SelectValue placeholder="Select intensity level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">1-3 (Mild discomfort)</SelectItem>
                      <SelectItem value="moderate">
                        4-6 (Noticeable distress)
                      </SelectItem>
                      <SelectItem value="high">
                        7-8 (Very distressing)
                      </SelectItem>
                      <SelectItem value="severe">
                        9-10 (Extremely overwhelming)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Coping Suggestions */}
              {selectedScenario && (
                <div className="space-y-4">
                  <h3 className="font-medium">Immediate support techniques:</h3>
                  <div className="grid md:grid-cols-2 gap-3">
                    {/* Breathing Exercise */}
                    <Card className="p-4 bg-card/30 border-border/30">
                      <h4 className="font-medium text-sm mb-2 flex items-center space-x-2">
                        <Wind className="h-4 w-4 text-therapeutic" />
                        <span>Breathing Exercise</span>
                      </h4>
                      {!isBreathing ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={startBreathing}
                          className="border-border/50"
                        >
                          Start 4-7-8 Breathing
                        </Button>
                      ) : (
                        <div className="space-y-3">
                          <div className="text-center">
                            <div
                              className={`w-16 h-16 mx-auto rounded-full border-4 border-therapeutic/30 flex items-center justify-center transition-transform duration-1000 ${
                                breathingPhase === "inhale"
                                  ? "scale-110 border-therapeutic"
                                  : breathingPhase === "hold"
                                  ? "scale-110"
                                  : "scale-90"
                              }`}
                            >
                              <span className="text-lg font-bold text-therapeutic">
                                {breathingCount}
                              </span>
                            </div>
                            <p className="text-sm mt-2 capitalize text-therapeutic">
                              {breathingPhase}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setIsBreathing(false)}
                            className="w-full text-muted-foreground"
                          >
                            Stop
                          </Button>
                        </div>
                      )}
                    </Card>

                    {/* Affirmations */}
                    <Card className="p-4 bg-card/30 border-border/30">
                      <h4 className="font-medium text-sm mb-2 flex items-center space-x-2">
                        <Heart className="h-4 w-4 text-therapeutic" />
                        <span>Calming Affirmations</span>
                      </h4>
                      {!showAffirmations ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setShowAffirmations(true)}
                          className="border-border/50"
                        >
                          Show Affirmations
                        </Button>
                      ) : (
                        <div className="space-y-3">
                          <p className="text-sm text-center italic text-therapeutic">
                            "{affirmations[currentAffirmation]}"
                          </p>
                          <div className="flex space-x-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={nextAffirmation}
                              className="flex-1 text-therapeutic"
                            >
                              Next →
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setShowAffirmations(false)}
                              className="text-muted-foreground"
                            >
                              Close
                            </Button>
                          </div>
                        </div>
                      )}
                    </Card>
                  </div>
                </div>
              )}

              {/* Save Entry */}
              <div className="pt-6 border-t border-border/30">
                <div className="flex justify-between items-center">
                  <p className="text-xs text-muted-foreground">
                    Your entry will be saved privately and securely
                  </p>
                  <Button
                    onClick={handleSave}
                    disabled={!content.trim() && !isRecording}
                    className="btn-mindful"
                  >
                    Save Entry
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default BreakdownBox;
