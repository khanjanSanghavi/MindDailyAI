import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { 
  ArrowLeft, Heart, Mic, MicOff, Wind, Brain, Zap, CloudRain, 
  AlertTriangle, MessageSquare, Library, Activity, Check, 
  Eye, Hand, Ear, Coffee, PlayCircle, PauseCircle,
  Thermometer, Mountain, Music, Sparkles, Target, Footprints,
  Sun, Volume2, X, Bell, Keyboard, Phone
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// ===== INTERFACES =====
interface BreakdownEntry {
  id: string;
  scenario: string;
  content: string;
  intensity: string;
  timestamp: Date;
  voiceNote?: string;
  copingUsed: string[];
}

interface Exercise {
  id: string;
  title: string;
  description: string;
  icon: any;
  color: string;
  type: 'breathing' | 'grounding' | 'cognitive' | 'physical' | 'connection' | 'sensory';
}

interface Sound {
  id: string;
  name: string;
  type: string;
  duration: string;
  url: string;
}

// ===== SOUND LIBRARY =====
const soundTherapy = {
  panic_attack: [
    { 
      id: 'ocean_waves', 
      name: 'Ocean Waves', 
      type: 'nature', 
      duration: 'Loop', 
      url: 'https://assets.mixkit.co/active_storage/sfx/2393/2393-preview.mp3'
    },
    { 
      id: 'rain_sounds', 
      name: 'Gentle Rain', 
      type: 'nature', 
      duration: 'Loop', 
      url: 'https://assets.mixkit.co/active_storage/sfx/2394/2394-preview.mp3'
    },
    { 
      id: 'calm_breathing', 
      name: 'Deep Calm', 
      type: 'meditation', 
      duration: 'Loop', 
      url: 'https://assets.mixkit.co/active_storage/sfx/2417/2417-preview.mp3'
    },
  ],
  anxiety_spike: [
    { 
      id: 'forest_ambience', 
      name: 'Forest Ambience', 
      type: 'nature', 
      duration: 'Loop', 
      url: 'https://assets.mixkit.co/active_storage/sfx/2398/2398-preview.mp3'
    },
    { 
      id: 'meditation_bells', 
      name: 'Meditation Bells', 
      type: 'meditation', 
      duration: 'Loop', 
      url: 'https://assets.mixkit.co/active_storage/sfx/2419/2419-preview.mp3'
    },
    { 
      id: 'peaceful_garden', 
      name: 'Peaceful Garden', 
      type: 'nature', 
      duration: 'Loop', 
      url: 'https://assets.mixkit.co/active_storage/sfx/2399/2399-preview.mp3'
    },
  ],
  sudden_sadness: [
    { 
      id: 'piano_calm', 
      name: 'Soft Piano', 
      type: 'music', 
      duration: '15 min', 
      url: 'https://assets.mixkit.co/active_storage/sfx/2489/2489-preview.mp3'
    },
    { 
      id: 'morning_birds', 
      name: 'Morning Birds', 
      type: 'nature', 
      duration: 'Loop', 
      url: 'https://assets.mixkit.co/active_storage/sfx/2396/2396-preview.mp3'
    },
    { 
      id: 'comfort_music', 
      name: 'Comforting Music', 
      type: 'music', 
      duration: '12 min', 
      url: 'https://assets.mixkit.co/active_storage/sfx/2490/2490-preview.mp3'
    },
  ],
  overwhelming_stress: [
    { 
      id: 'white_noise', 
      name: 'White Noise', 
      type: 'noise', 
      duration: 'Loop', 
      url: 'https://assets.mixkit.co/active_storage/sfx/2413/2413-preview.mp3'
    },
    { 
      id: 'waterfall', 
      name: 'Waterfall', 
      type: 'nature', 
      duration: 'Loop', 
      url: 'https://assets.mixkit.co/active_storage/sfx/2400/2400-preview.mp3'
    },
    { 
      id: 'ambient_calm', 
      name: 'Ambient Calm', 
      type: 'music', 
      duration: 'Loop', 
      url: 'https://assets.mixkit.co/active_storage/sfx/2420/2420-preview.mp3'
    },
  ]
};

// ===== QUICK SELECT OPTIONS =====
const quickGroundingOptions = {
  see: ['My phone', 'A chair', 'The ceiling', 'A door', 'A window', 'The floor', 'My hands', 'A lamp'],
  touch: ['My clothes', 'The chair I\'m sitting on', 'My phone', 'The ground beneath me', 'My hair', 'A table', 'The wall'],
  hear: ['My breathing', 'Traffic outside', 'A clock ticking', 'My heartbeat', 'Birds', 'Wind', 'People talking', 'Silence'],
  smell: ['Fresh air', 'My clothes', 'Nothing specific', 'Coffee', 'Food', 'Perfume/cologne', 'Clean laundry'],
  taste: ['My mouth', 'Nothing specific', 'Coffee', 'Water', 'Food', 'Mint', 'Tea']
};

const commonWorries = [
  'Work deadlines',
  'Relationships',
  'Money/finances',
  'Health concerns',
  'Future uncertainty',
  'Family issues',
  'School/exams',
  'Social situations',
  'Not being good enough'
];

const commonGratitude = [
  'A warm bed',
  'Food to eat',
  'A roof over my head',
  'Someone who cares',
  'Being alive',
  'My health',
  'Sunlight',
  'A hot shower',
  'My pet',
  'Music',
  'A kind word today'
];

// ===== TEXT-TO-SPEECH FUNCTION =====
const speakText = (text: string, rate: number = 0.9, pitch: number = 1.0) => {
  // Cancel any ongoing speech
  window.speechSynthesis.cancel();
  
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = rate; // Speed (0.1 to 10)
  utterance.pitch = pitch; // Pitch (0 to 2)
  utterance.volume = 0.8; // Volume (0 to 1)
  
  // Try to use a calming voice (female voice if available)
  const voices = window.speechSynthesis.getVoices();
  const calmVoice = voices.find(voice => 
    voice.name.includes('Female') || 
    voice.name.includes('Samantha') || 
    voice.name.includes('Karen') ||
    voice.name.includes('Google UK English Female')
  ) || voices[0];
  
  if (calmVoice) {
    utterance.voice = calmVoice;
  }
  
  window.speechSynthesis.speak(utterance);
};

const stopSpeaking = () => {
  window.speechSynthesis.cancel();
};

// ===== SCENARIOS =====
const breakdownScenarios = [
  {
    id: 'panic_attack',
    title: 'Panic Attack',
    description: 'Sudden overwhelming fear or anxiety',
    icon: AlertTriangle,
    color: 'destructive',
    exercises: [
      {
        id: 'panic_breathing',
        title: '4-7-8 Emergency Breathing',
        description: 'Activates your parasympathetic nervous system to stop panic',
        icon: Wind,
        color: 'blue',
        type: 'breathing'
      },
      {
        id: 'panic_grounding',
        title: '5-4-3-2-1 Grounding',
        description: 'Anchor yourself in the present moment using your senses',
        icon: Eye,
        color: 'green',
        type: 'grounding'
      },
      {
        id: 'panic_safe_place',
        title: 'Safe Place Visualization',
        description: 'Imagine your safest, most peaceful place',
        icon: Mountain,
        color: 'purple',
        type: 'cognitive'
      }
    ]
  },
  {
    id: 'anxiety_spike',
    title: 'Anxiety Spike',
    description: 'Racing thoughts and worry',
    icon: Brain,
    color: 'therapeutic',
    exercises: [
      {
        id: 'anxiety_box_breathing',
        title: 'Box Breathing',
        description: 'Calm your nervous system with equal breathing',
        icon: Wind,
        color: 'blue',
        type: 'breathing'
      },
      {
        id: 'anxiety_worry_tree',
        title: 'Worry Decision Tree',
        description: 'Sort worries into controllable vs uncontrollable',
        icon: Target,
        color: 'orange',
        type: 'cognitive'
      },
      {
        id: 'anxiety_progressive_relaxation',
        title: 'Progressive Muscle Relaxation',
        description: 'Release physical tension from head to toe',
        icon: Activity,
        color: 'green',
        type: 'physical'
      }
    ]
  },
  {
    id: 'sudden_sadness',
    title: 'Sudden Sadness',
    description: 'Overwhelming feelings of sadness',
    icon: CloudRain,
    color: 'accent',
    exercises: [
      {
        id: 'sadness_self_compassion',
        title: 'Self-Compassion Touch',
        description: 'Comfort yourself with gentle touch and kind words',
        icon: Heart,
        color: 'pink',
        type: 'sensory'
      },
      {
        id: 'sadness_movement',
        title: 'Gentle Movement',
        description: 'Walk slowly and notice your surroundings',
        icon: Footprints,
        color: 'green',
        type: 'physical'
      },
      {
        id: 'sadness_gratitude',
        title: 'Three Good Things',
        description: 'Find three small things that brought light today',
        icon: Sparkles,
        color: 'yellow',
        type: 'cognitive'
      }
    ]
  },
  {
    id: 'overwhelming_stress',
    title: 'Overwhelming Stress',
    description: 'Feeling completely overwhelmed',
    icon: Zap,
    color: 'primary',
    exercises: [
      {
        id: 'stress_brain_dump',
        title: 'Brain Dump',
        description: 'Write everything on your mind without filtering',
        icon: Brain,
        color: 'purple',
        type: 'cognitive'
      },
      {
        id: 'stress_priority_matrix',
        title: 'Priority Matrix',
        description: 'Sort tasks: Urgent/Important, Can Wait, Delegate, Delete',
        icon: Target,
        color: 'orange',
        type: 'cognitive'
      },
      {
        id: 'stress_body_scan',
        title: 'Body Scan Meditation',
        description: 'Notice and release tension throughout your body',
        icon: Activity,
        color: 'green',
        type: 'physical'
      }
    ]
  }
];

// ===== BEEP SOUND GENERATOR =====
const createBeep = (frequency: number, duration: number, volume: number = 0.3) => {
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = frequency;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(volume, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration);
  } catch (error) {
    console.error('Beep sound error:', error);
  }
};

const playBreathingBeep = (phase: 'inhale' | 'hold' | 'exhale' | 'rest') => {
  switch (phase) {
    case 'inhale':
      createBeep(440, 0.2);
      break;
    case 'hold':
      createBeep(330, 0.15);
      break;
    case 'exhale':
      createBeep(220, 0.2);
      break;
    case 'rest':
      createBeep(277, 0.15);
      break;
  }
};

// ===== VOICE INPUT COMPONENT =====
const VoiceInput = ({ 
  onTranscript, 
  placeholder = "Speak or type...",
  value,
  onChange,
  onQuickSelect,
  quickOptions = [],
  className = ""
}: { 
  onTranscript: (text: string) => void;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  onQuickSelect?: (option: string) => void;
  quickOptions?: string[];
  className?: string;
}) => {
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognitionInstance = new SpeechRecognition();
        recognitionInstance.continuous = false;
        recognitionInstance.interimResults = false;
        recognitionInstance.lang = 'en-US';
        
        recognitionInstance.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          onTranscript(transcript);
          setIsListening(false);
        };
        
        recognitionInstance.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error);
          setIsListening(false);
          if (event.error !== 'no-speech') {
            toast({
              title: "Voice input error",
              description: "Please try again or type instead.",
              variant: "destructive",
            });
          }
        };
        
        recognitionInstance.onend = () => {
          setIsListening(false);
        };
        
        setRecognition(recognitionInstance);
      }
    }
  }, []);

  const toggleListening = () => {
    if (!recognition) {
      toast({
        title: "Not supported",
        description: "Voice input not available in your browser.",
        variant: "destructive",
      });
      return;
    }

    if (isListening) {
      recognition.stop();
      setIsListening(false);
    } else {
      recognition.start();
      setIsListening(true);
      toast({
        title: "Listening...",
        description: "Speak now",
      });
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className={`w-full px-4 py-3 pr-12 rounded-md border border-border/50 bg-background/50 focus:outline-none focus:border-therapeutic focus:ring-2 focus:ring-therapeutic/20 ${className}`}
          />
          <Keyboard className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        </div>
        <Button
          type="button"
          onClick={toggleListening}
          variant={isListening ? "default" : "outline"}
          className={`px-4 ${isListening ? 'bg-red-500 hover:bg-red-600 animate-pulse' : ''}`}
        >
          {isListening ? (
            <>
              <MicOff className="h-4 w-4 mr-2" />
              Stop
            </>
          ) : (
            <>
              <Mic className="h-4 w-4 mr-2" />
              Speak
            </>
          )}
        </Button>
      </div>

      {quickOptions.length > 0 && onQuickSelect && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">Or tap to select:</p>
          <div className="flex flex-wrap gap-2">
            {quickOptions.map((option, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onQuickSelect(option)}
                className="px-3 py-1.5 text-sm rounded-full bg-card/50 border border-border/50 hover:border-therapeutic/50 hover:bg-therapeutic/5 transition-all"
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ===== SOUND PLAYER COMPONENT =====
const SoundPlayer = ({ sounds, onSoundUsed }: { sounds: Sound[], onSoundUsed: (name: string) => void }) => {
  const [activeSound, setActiveSound] = useState<string | null>(null);
  const [volume, setVolume] = useState(0.5);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audio.volume = volume;
    
    audio.addEventListener('ended', () => {
      setIsPlaying(false);
    });

    audio.addEventListener('error', (e) => {
      console.error('Audio error:', e);
      setError('Failed to load audio');
      setIsPlaying(false);
      setIsLoading(false);
      toast({
        title: "Audio Error",
        description: "Couldn't play this sound. Try another one.",
        variant: "destructive",
      });
    });

    audio.addEventListener('canplay', () => {
      setIsLoading(false);
    });

    audio.addEventListener('loadstart', () => {
      setIsLoading(true);
    });

    audioRef.current = audio;

    return () => {
      audio.pause();
      audio.src = '';
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const playSound = async (sound: Sound) => {
    if (!audioRef.current) return;

    try {
      setError(null);

      if (activeSound === sound.id && isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
        return;
      }

      if (activeSound !== sound.id) {
        audioRef.current.pause();
        audioRef.current.src = sound.url;
        audioRef.current.loop = sound.duration === 'Loop';
        audioRef.current.load();
      }

      const playPromise = audioRef.current.play();
      
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setActiveSound(sound.id);
            setIsPlaying(true);
            setIsLoading(false);
            onSoundUsed(sound.name);
          })
          .catch((err) => {
            console.error('Play error:', err);
            if (err.name === 'NotAllowedError') {
              toast({
                title: "Interaction Required",
                description: "Click the play button to start audio.",
              });
            } else {
              setError('Could not play audio');
            }
            setIsPlaying(false);
            setIsLoading(false);
          });
      }
    } catch (err) {
      console.error('Sound play error:', err);
      setError('Failed to play sound');
      setIsPlaying(false);
      setIsLoading(false);
    }
  };

  const stopAll = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
      setActiveSound(null);
    }
  };

  const getSoundIcon = (type: string) => {
    switch (type) {
      case 'nature': return '🌿';
      case 'binaural': return '🎧';
      case 'music': return '🎵';
      case 'guided': return '🗣️';
      case 'noise': return '〰️';
      case 'meditation': return '🧘';
      default: return '🔊';
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-medium text-sm flex items-center gap-2">
          <Music className="h-4 w-4 text-therapeutic" />
          Calming Sounds
        </h4>
        {isPlaying && (
          <Button variant="ghost" size="sm" onClick={stopAll} className="text-xs h-7">
            <PauseCircle className="h-3 w-3 mr-1" />
            Stop
          </Button>
        )}
      </div>

      {error && (
        <div className="p-2 bg-destructive/10 border border-destructive/20 rounded text-xs text-destructive">
          {error}
        </div>
      )}

      <div className="grid gap-2">
        {sounds.map((sound) => {
          const isActive = activeSound === sound.id;
          const isCurrentlyPlaying = isActive && isPlaying;
          const isCurrentlyLoading = isActive && isLoading;

          return (
            <div
              key={sound.id}
              className={`p-3 rounded-lg cursor-pointer transition-all border ${
                isCurrentlyPlaying
                  ? 'border-therapeutic bg-therapeutic/5 shadow-md' 
                  : 'border-border/50 hover:border-therapeutic/30 bg-card/30'
              }`}
              onClick={() => playSound(sound)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 flex-1">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-lg ${
                    isCurrentlyPlaying ? 'bg-therapeutic/20 animate-pulse' : 'bg-background/50'
                  }`}>
                    {getSoundIcon(sound.type)}
                  </div>
                  <div className="flex-1">
                    <h5 className="font-medium text-sm">{sound.name}</h5>
                    <p className="text-xs text-muted-foreground capitalize">
                      {sound.type} • {sound.duration}
                    </p>
                  </div>
                </div>
                <Button 
                  size="sm" 
                  variant={isCurrentlyPlaying ? "default" : "ghost"}
                  className={`h-7 ${isCurrentlyPlaying ? "bg-therapeutic hover:bg-therapeutic/90" : ""}`}
                  disabled={isCurrentlyLoading}
                >
                  {isCurrentlyLoading ? (
                    <>
                      <div className="animate-spin h-3 w-3 border-2 border-current border-t-transparent rounded-full mr-1" />
                      <span className="text-xs">Loading</span>
                    </>
                  ) : isCurrentlyPlaying ? (
                    <>
                      <PauseCircle className="h-3 w-3 mr-1" />
                      <span className="text-xs">Pause</span>
                    </>
                  ) : (
                    <>
                      <PlayCircle className="h-3 w-3 mr-1" />
                      <span className="text-xs">Play</span>
                    </>
                  )}
                </Button>
              </div>

              {isCurrentlyPlaying && (
                <div className="mt-2 flex items-center gap-2">
                  <Volume2 className="h-3 w-3 text-muted-foreground" />
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={volume}
                    onChange={(e) => setVolume(parseFloat(e.target.value))}
                    className="flex-1 h-1 bg-border/50 rounded-lg appearance-none cursor-pointer accent-therapeutic"
                    onClick={(e) => e.stopPropagation()}
                  />
                  <span className="text-xs font-medium w-8 text-muted-foreground">{Math.round(volume * 100)}%</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <p className="text-xs text-muted-foreground text-center">
        💡 Use headphones for best effect
      </p>
    </div>
  );
};

// ===== MAIN COMPONENT =====
const BreakdownBox = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [entries, setEntries] = useState<BreakdownEntry[]>([]);
  const [selectedScenario, setSelectedScenario] = useState<typeof breakdownScenarios[0] | null>(null);
  const [content, setContent] = useState('');
  const [intensity, setIntensity] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);
  const [copingUsed, setCopingUsed] = useState<string[]>([]);
  
  // Modal state
  const [exerciseModalOpen, setExerciseModalOpen] = useState(false);
  const [activeExercise, setActiveExercise] = useState<Exercise | null>(null);
  const [exerciseStep, setExerciseStep] = useState(0);

  // Breathing states
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathingPhase, setBreathingPhase] = useState<'inhale' | 'hold' | 'exhale' | 'rest'>('inhale');
  const [breathingCount, setBreathingCount] = useState(4);
  const [breathingCycle, setBreathingCycle] = useState(0);
  const [beepsEnabled, setBeepsEnabled] = useState(true);

  // Grounding states
  const [groundingStep, setGroundingStep] = useState(0);
  const [groundingItems, setGroundingItems] = useState<string[]>([]);
  const [groundingInput, setGroundingInput] = useState('');

  // Cognitive exercise states
  const [cognitiveInput, setCognitiveInput] = useState('');
  const [cognitiveItems, setCognitiveItems] = useState<any[]>([]);

  // Progressive relaxation states
  const [relaxationPart, setRelaxationPart] = useState(0);
  const [relaxationPhase, setRelaxationPhase] = useState<'tense' | 'relax'>('tense');
  const [tensionTimer, setTensionTimer] = useState(5);

  const bodyParts = [
    { name: 'Forehead', instruction: 'Raise your eyebrows as high as possible' },
    { name: 'Eyes', instruction: 'Squeeze your eyes shut tightly' },
    { name: 'Jaw', instruction: 'Clench your jaw tightly' },
    { name: 'Neck', instruction: 'Pull your shoulders up toward your ears' },
    { name: 'Arms', instruction: 'Make tight fists and tense your arms' },
    { name: 'Chest', instruction: 'Take a deep breath and hold it' },
    { name: 'Stomach', instruction: 'Tighten your stomach muscles' },
    { name: 'Legs', instruction: 'Tense your thigh and calf muscles' },
    { name: 'Feet', instruction: 'Curl your toes tightly' }
  ];

  const groundingSteps = [
    { sense: 'see', count: 5, icon: Eye, prompt: 'Name 5 things you can SEE around you', color: 'text-blue-500' },
    { sense: 'touch', count: 4, icon: Hand, prompt: 'Name 4 things you can TOUCH or FEEL', color: 'text-green-500' },
    { sense: 'hear', count: 3, icon: Ear, prompt: 'Name 3 sounds you can HEAR right now', color: 'text-purple-500' },
    // { sense: 'smell', count: 2, icon: Nose, prompt: 'Name 2 things you can SMELL', color: 'text-yellow-500' },
    { sense: 'taste', count: 1, icon: Coffee, prompt: 'Name 1 thing you can TASTE', color: 'text-red-500' }
  ];

  // Load entries
  useEffect(() => {
    const savedEntries = localStorage.getItem('breakdownEntries');
    if (savedEntries) {
      const parsed = JSON.parse(savedEntries).map((entry: any) => ({
        ...entry,
        timestamp: new Date(entry.timestamp)
      }));
      setEntries(parsed);
    }
  }, []);

  // Speech Recognition for main journal
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognitionInstance = new SpeechRecognition();
        recognitionInstance.continuous = true;
        recognitionInstance.interimResults = true;
        
        recognitionInstance.onresult = (event: any) => {
          let finalTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript + ' ';
            }
          }
          if (finalTranscript) {
            setContent(prev => prev + finalTranscript);
          }
        };
        
        recognitionInstance.onerror = () => {
          setIsRecording(false);
        };
        
        setRecognition(recognitionInstance);
      }
    }
  }, []);

  // Breathing controller WITH BEEPS
  useEffect(() => {
    if (!breathingActive) return;

    const is478 = activeExercise?.id === 'panic_breathing';
    const timings = is478
      ? { inhale: 4, hold: 7, exhale: 8, rest: 0 }
      : { inhale: 4, hold: 4, exhale: 4, rest: 4 };

    const interval = setInterval(() => {
      setBreathingCount(prev => {
        if (prev <= 1) {
          const nextPhase = breathingPhase === 'inhale' ? 'hold' :
                           breathingPhase === 'hold' ? 'exhale' :
                           breathingPhase === 'exhale' ? (is478 ? 'inhale' : 'rest') : 'inhale';
          
          // Play beep sound when phase changes
          if (beepsEnabled) {
            playBreathingBeep(nextPhase);
          }
          
          setBreathingPhase(nextPhase as any);
          
          if (breathingPhase === 'exhale') {
            setBreathingCycle(c => c + 1);
          }
          
          return timings[nextPhase];
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [breathingActive, breathingPhase, activeExercise, beepsEnabled]);

  // Progressive relaxation timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (relaxationPhase === 'tense' && activeExercise?.id === 'anxiety_progressive_relaxation') {
      setTensionTimer(5);
      interval = setInterval(() => {
        setTensionTimer(prev => {
          if (prev <= 1) {
            createBeep(523, 0.3, 0.4);
            clearInterval(interval);
            return 0;
          }
          createBeep(330, 0.1, 0.2);
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [relaxationPhase, relaxationPart, activeExercise]);

  const startExercise = (exercise: Exercise) => {
    setActiveExercise(exercise);
    setExerciseModalOpen(true);
    setExerciseStep(0);
    setCognitiveItems([]);
    setCognitiveInput('');
    setGroundingStep(0);
    setGroundingItems([]);
    setGroundingInput('');
    setRelaxationPart(0);
    setRelaxationPhase('tense');
    setTensionTimer(5);
    
    if (exercise.type === 'breathing') {
      setBreathingActive(true);
      setBreathingPhase('inhale');
      setBreathingCount(4);
      setBreathingCycle(0);
    }

    if (!copingUsed.includes(exercise.title)) {
      setCopingUsed([...copingUsed, exercise.title]);
    }
  };

  const closeExerciseModal = () => {
    setExerciseModalOpen(false);
    setBreathingActive(false);
    setTimeout(() => {
      setActiveExercise(null);
      setExerciseStep(0);
      setTensionTimer(5);
    }, 300);
  };

  const addGroundingItem = () => {
    if (!groundingInput.trim()) return;
    
    const newItems = [...groundingItems, groundingInput.trim()];
    setGroundingItems(newItems);
    setGroundingInput('');
    
    const currentStep = groundingSteps[groundingStep];
    const itemsForCurrentStep = newItems.filter((_, idx) => {
      const stepStart = groundingSteps.slice(0, groundingStep).reduce((sum, s) => sum + s.count, 0);
      const stepEnd = stepStart + currentStep.count;
      return idx >= stepStart && idx < stepEnd;
    });
    
    if (itemsForCurrentStep.length >= currentStep.count) {
      if (groundingStep < groundingSteps.length - 1) {
        setTimeout(() => setGroundingStep(groundingStep + 1), 500);
      }
    }
  };

  const addGroundingItemFromVoice = (transcript: string) => {
    const trimmed = transcript.trim();
    if (trimmed) {
      setGroundingInput(trimmed);
      setTimeout(() => {
        addGroundingItem();
      }, 100);
    }
  };

  const addCognitiveItem = (category?: string) => {
    if (!cognitiveInput.trim()) return;
    
    const newItem = category 
      ? { text: cognitiveInput.trim(), category }
      : cognitiveInput.trim();
    
    setCognitiveItems([...cognitiveItems, newItem]);
    setCognitiveInput('');
    setExerciseStep(exerciseStep + 1);
  };

  const nextRelaxationPart = () => {
    if (relaxationPhase === 'tense') {
      setRelaxationPhase('relax');
    } else {
      if (relaxationPart < bodyParts.length - 1) {
        setRelaxationPart(relaxationPart + 1);
        setRelaxationPhase('tense');
      }
    }
  };

  const toggleRecording = () => {
    if (!recognition) {
      toast({
        title: "Not supported",
        description: "Voice recognition not available.",
        variant: "destructive",
      });
      return;
    }

    if (!isRecording) {
      recognition.start();
      setIsRecording(true);
    } else {
      recognition.stop();
      setIsRecording(false);
    }
  };

  const handleSave = () => {
    const entry: BreakdownEntry = {
      id: Date.now().toString(),
      scenario: selectedScenario?.id || 'free_write',
      content,
      intensity,
      timestamp: new Date(),
      voiceNote: isRecording ? `voice_${Date.now()}.mp3` : undefined,
      copingUsed
    };
    
    const updatedEntries = [...entries, entry];
    setEntries(updatedEntries);
    localStorage.setItem('breakdownEntries', JSON.stringify(updatedEntries));
    
    toast({
      title: "Entry Saved",
      description: "You're doing great. Keep going.",
    });
    
    setContent('');
    setIntensity('');
    setSelectedScenario(null);
    setCopingUsed([]);
  };

  const getBreathingCircleSize = () => {
    if (breathingPhase === 'inhale') return 'scale-150';
    if (breathingPhase === 'hold') return 'scale-150';
    if (breathingPhase === 'exhale') return 'scale-75';
    return 'scale-100';
  };

  const getBreathingGradient = () => {
    if (breathingPhase === 'inhale') return 'from-blue-400 to-blue-600';
    if (breathingPhase === 'hold') return 'from-purple-400 to-purple-600';
    if (breathingPhase === 'exhale') return 'from-green-400 to-green-600';
    return 'from-gray-400 to-gray-600';
  };

  const renderExerciseContent = () => {
    if (!activeExercise) return null;

    // ===== BREATHING EXERCISES =====
    if (activeExercise.type === 'breathing') {
      return (
        <div className="space-y-6">
          <div className="relative h-72 flex items-center justify-center bg-gradient-to-br from-background to-card/30 rounded-xl overflow-hidden">
            <div className={`absolute w-48 h-48 rounded-full bg-gradient-to-br ${getBreathingGradient()} transition-all duration-[3000ms] ease-in-out ${getBreathingCircleSize()} opacity-80 shadow-2xl`} />
            <div className="relative z-10 text-center">
              <div className="text-6xl font-bold text-white mb-4 drop-shadow-lg">{breathingCount}</div>
              <div className="text-2xl font-medium text-white capitalize mb-2 drop-shadow">{breathingPhase}</div>
              <div className="text-sm text-white/80 drop-shadow">Cycle {breathingCycle + 1}</div>
            </div>
          </div>

          <div className="p-4 bg-card/50 rounded-lg space-y-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Guide sounds</span>
              <button
                onClick={() => setBeepsEnabled(!beepsEnabled)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all ${
                  beepsEnabled 
                    ? 'bg-therapeutic/10 border-therapeutic/30 text-therapeutic' 
                    : 'bg-card border-border/50 text-muted-foreground'
                }`}
              >
                <Bell className="h-4 w-4" />
                <span className="text-sm">{beepsEnabled ? 'On' : 'Off'}</span>
              </button>
            </div>

            <p className="text-sm text-center text-muted-foreground">
              {activeExercise.id === 'panic_breathing' 
                ? "Listen for gentle beeps to guide your breathing rhythm"
                : "Follow the beeps: inhale (high) → hold → exhale (low) → rest"}
            </p>
            <div className="flex justify-center gap-6 text-sm">
              <span className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-full bg-blue-500" />
                Inhale: {activeExercise.id === 'panic_breathing' ? '4s' : '4s'}
              </span>
              <span className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-full bg-purple-500" />
                Hold: {activeExercise.id === 'panic_breathing' ? '7s' : '4s'}
              </span>
              <span className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-full bg-green-500" />
                Exhale: {activeExercise.id === 'panic_breathing' ? '8s' : '4s'}
              </span>
            </div>
          </div>
        </div>
      );
    }

    // ===== GROUNDING EXERCISE =====
    if (activeExercise.id === 'panic_grounding') {
      const currentSense = groundingSteps[groundingStep].sense;
      const quickOptionsForSense = quickGroundingOptions[currentSense as keyof typeof quickGroundingOptions] || [];

      return (
        <div className="space-y-4">
          <div className="p-5 bg-gradient-to-br from-therapeutic/10 to-accent/10 rounded-lg border border-therapeutic/20">
            <div className="flex items-center gap-3 mb-4">
              {React.createElement(groundingSteps[groundingStep].icon, { 
                className: `h-7 w-7 ${groundingSteps[groundingStep].color}` 
              })}
              <h4 className="font-medium text-lg">{groundingSteps[groundingStep].prompt}</h4>
            </div>
            
            <Progress 
              value={(groundingItems.filter((_, idx) => {
                const stepStart = groundingSteps.slice(0, groundingStep).reduce((sum, s) => sum + s.count, 0);
                const stepEnd = stepStart + groundingSteps[groundingStep].count;
                return idx >= stepStart && idx < stepEnd;
              }).length / groundingSteps[groundingStep].count) * 100}
              className="h-2 mb-4"
            />

            <VoiceInput
              value={groundingInput}
              onChange={setGroundingInput}
              onTranscript={addGroundingItemFromVoice}
              onQuickSelect={(option) => {
                setGroundingInput(option);
                setTimeout(() => {
                  addGroundingItem();
                }, 100);
              }}
              quickOptions={quickOptionsForSense}
              placeholder="Type, speak, or tap to select..."
            />

            <Button 
              onClick={addGroundingItem}
              disabled={!groundingInput.trim()} 
              className="w-full mt-3"
            >
              <Check className="h-4 w-4 mr-2" />
              Add
            </Button>

            {groundingItems.filter((_, idx) => {
              const stepStart = groundingSteps.slice(0, groundingStep).reduce((sum, s) => sum + s.count, 0);
              const stepEnd = stepStart + groundingSteps[groundingStep].count;
              return idx >= stepStart && idx < stepEnd;
            }).length > 0 && (
              <div className="space-y-2 mt-4">
                {groundingItems.filter((_, idx) => {
                  const stepStart = groundingSteps.slice(0, groundingStep).reduce((sum, s) => sum + s.count, 0);
                  const stepEnd = stepStart + groundingSteps[groundingStep].count;
                  return idx >= stepStart && idx < stepEnd;
                }).map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2 p-2 bg-card/50 rounded animate-fade-in">
                    <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                    <span className="text-sm">{item}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {groundingSteps.map((step, idx) => (
              <div
                key={idx}
                className={`flex-1 h-2 rounded-full transition-all ${
                  idx < groundingStep ? 'bg-green-500' :
                  idx === groundingStep ? 'bg-therapeutic' : 'bg-border/50'
                }`}
              />
            ))}
          </div>

          {groundingStep === groundingSteps.length - 1 && 
           groundingItems.length === groundingSteps.reduce((sum, s) => sum + s.count, 0) && (
            <div className="text-center p-4 bg-green-500/10 rounded-lg border border-green-500/20 animate-fade-in">
              <p className="text-lg font-medium text-green-600 mb-2">✨ Grounding Complete!</p>
              <p className="text-sm text-muted-foreground">You're present and connected to this moment</p>
            </div>
          )}
        </div>
      );
    }

    // ===== SAFE PLACE VISUALIZATION =====
    if (activeExercise.id === 'panic_safe_place') {
      const visualizationSteps = [
        { 
          text: "Close your eyes and take three deep breaths",
          image: "🌬️",
          prompt: "Breathe in... hold... breathe out..."
        },
        { 
          text: "Think of a place where you feel completely safe",
          image: "🏡",
          prompt: "It could be real or imaginary..."
        },
        { 
          text: "What do you see in this safe place?",
          image: "👁️",
          prompt: "Colors, shapes, objects around you..."
        },
        { 
          text: "What sounds do you hear there?",
          image: "👂",
          prompt: "Nature, silence, familiar voices..."
        },
        { 
          text: "What do you feel in this place?",
          image: "✨",
          prompt: "Temperature, textures, sensations..."
        },
        { 
          text: "You are safe here",
          image: "💆",
          prompt: "You are calm. You are protected."
        }
      ];

      return (
        <div className="space-y-4">
          <div className="p-6 bg-gradient-to-br from-purple-500/10 to-indigo-500/10 rounded-lg border border-purple-500/20">
            <div className="text-center mb-6">
              <div className="text-6xl mb-4">{visualizationSteps[exerciseStep].image}</div>
              <h4 className="text-xl font-medium mb-2">{visualizationSteps[exerciseStep].text}</h4>
              <p className="text-muted-foreground italic">{visualizationSteps[exerciseStep].prompt}</p>
            </div>

            <Progress value={((exerciseStep + 1) / visualizationSteps.length) * 100} className="h-2 mb-6" />

            <div className="flex gap-3">
              {exerciseStep > 0 && (
                <Button 
                  variant="outline"
                  onClick={() => setExerciseStep(Math.max(0, exerciseStep - 1))}
                  className="flex-1"
                >
                  ← Previous
                </Button>
              )}
              {exerciseStep < visualizationSteps.length - 1 ? (
                <Button 
                  onClick={() => setExerciseStep(Math.min(visualizationSteps.length - 1, exerciseStep + 1))}
                  className="flex-1 bg-gradient-to-r from-purple-500 to-indigo-500"
                >
                  Next →
                </Button>
              ) : (
                <Button 
                  onClick={closeExerciseModal}
                  className="flex-1 bg-gradient-to-r from-purple-500 to-indigo-500"
                >
                  Complete ✨
                </Button>
              )}
            </div>
          </div>

          {exerciseStep === 1 && (
            <div className="p-4 bg-card/50 rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">Optional: Describe your safe place</p>
              <VoiceInput
                value={cognitiveInput}
                onChange={setCognitiveInput}
                onTranscript={(text) => setCognitiveInput(text)}
                placeholder="My safe place is..."
              />
            </div>
          )}
        </div>
      );
    }

    // ===== PROGRESSIVE MUSCLE RELAXATION - WITH TIMER =====
    if (activeExercise.id === 'anxiety_progressive_relaxation') {
      return (
        <div className="space-y-4">
          <div className="p-6 bg-gradient-to-br from-green-500/10 to-teal-500/10 rounded-lg border border-green-500/20">
            <div className="text-center mb-6">
              <h4 className="text-xl font-medium mb-2">{bodyParts[relaxationPart].name}</h4>
              <p className="text-muted-foreground">{bodyParts[relaxationPart].instruction}</p>
            </div>

            <div className="flex justify-center mb-6">
              <div className={`w-32 h-32 rounded-full flex flex-col items-center justify-center text-5xl font-bold transition-all duration-500 relative ${
                relaxationPhase === 'tense' 
                  ? 'bg-red-500/20 text-red-500 scale-110' 
                  : 'bg-green-500/20 text-green-500 scale-90'
              }`}>
                <div>{relaxationPhase === 'tense' ? '💪' : '😌'}</div>
                {relaxationPhase === 'tense' && tensionTimer > 0 && (
                  <div className="absolute -bottom-3 text-2xl font-bold text-red-600 animate-pulse">
                    {tensionTimer}s
                  </div>
                )}
              </div>
            </div>

            <div className="text-center mb-6">
              <p className="text-xl font-medium">
                {relaxationPhase === 'tense' 
                  ? tensionTimer > 0 ? `Hold tight... ${tensionTimer} seconds` : 'Now release!' 
                  : 'Relax and breathe deeply...'}
              </p>
            </div>

            <Progress value={(relaxationPart / bodyParts.length) * 100} className="h-2 mb-6" />
            
            <Button 
              onClick={nextRelaxationPart} 
              className="w-full bg-gradient-to-r from-green-500 to-teal-500 h-12 text-lg"
              disabled={relaxationPhase === 'tense' && tensionTimer > 0}
            >
              {relaxationPhase === 'tense' && tensionTimer > 0 
                ? `Wait ${tensionTimer}s...` 
                : relaxationPhase === 'tense' 
                  ? 'Release Tension →' 
                  : relaxationPart < bodyParts.length - 1 
                    ? 'Next Body Part →' 
                    : 'Complete ✨'}
            </Button>
          </div>
        </div>
      );
    }

    // ===== WORRY DECISION TREE =====
    if (activeExercise.id === 'anxiety_worry_tree') {
      return (
        <div className="space-y-4">
          {exerciseStep === 0 && (
            <div className="p-5 bg-card/50 rounded-lg">
              <h4 className="font-medium mb-4 text-lg">What's worrying you right now?</h4>
              
              <VoiceInput
                value={cognitiveInput}
                onChange={setCognitiveInput}
                onTranscript={(text) => setCognitiveInput(text)}
                onQuickSelect={(option) => setCognitiveInput(option)}
                quickOptions={commonWorries}
                placeholder="Type, speak, or select a common worry..."
              />

              <Button 
                onClick={() => addCognitiveItem()} 
                className="w-full mt-4 h-12" 
                disabled={!cognitiveInput.trim()}
              >
                Next Step →
              </Button>
            </div>
          )}

          {exerciseStep === 1 && cognitiveItems.length > 0 && (
            <div className="p-5 bg-card/50 rounded-lg">
              <h4 className="font-medium mb-4 text-lg">Can you do something about this right now?</h4>
              <div className="p-4 bg-therapeutic/10 rounded mb-6 italic border border-therapeutic/20">
                "{cognitiveItems[0]}"
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Button 
                  onClick={() => {
                    setCognitiveItems([{ ...cognitiveItems[0], controllable: true }]);
                    setExerciseStep(2);
                  }}
                  className="bg-green-500 hover:bg-green-600 h-12"
                >
                  Yes, I can
                </Button>
                <Button 
                  onClick={() => {
                    setCognitiveItems([{ ...cognitiveItems[0], controllable: false }]);
                    setExerciseStep(3);
                  }}
                  variant="outline"
                  className="h-12"
                >
                  No, I can't
                </Button>
              </div>
            </div>
          )}

          {exerciseStep === 2 && (
            <div className="p-5 bg-green-500/10 rounded-lg border border-green-500/20">
              <h4 className="font-medium mb-4 text-lg text-green-600">Great! What's ONE small action you can take?</h4>
              <input
                type="text"
                value={cognitiveInput}
                onChange={(e) => setCognitiveInput(e.target.value)}
                placeholder="One small step..."
                className="w-full px-4 py-3 rounded-md border border-border/50 bg-background/50 focus:outline-none focus:border-therapeutic mb-4"
                autoFocus
              />
              <Button 
                onClick={() => {
                  addCognitiveItem('action');
                  toast({ title: "Action identified!", description: "You have a plan. Take it one step at a time." });
                }} 
                className="w-full bg-green-500 hover:bg-green-600 h-12" 
                disabled={!cognitiveInput.trim()}
              >
                Set Action Plan
              </Button>
            </div>
          )}

          {exerciseStep === 3 && (
            <div className="p-5 bg-blue-500/10 rounded-lg border border-blue-500/20">
              <h4 className="font-medium mb-4 text-lg text-blue-600">This is outside your control</h4>
              <p className="text-muted-foreground mb-6">
                Practice letting go. You've acknowledged this is beyond your control.
              </p>
              <Button 
                onClick={() => {
                  toast({ 
                    title: "Released", 
                    description: "You've acknowledged this is beyond your control. That takes strength." 
                  });
                  closeExerciseModal();
                }} 
                className="w-full bg-blue-500 hover:bg-blue-600 h-12"
              >
                I Release This
              </Button>
            </div>
          )}
        </div>
      );
    }

    // ===== SELF-COMPASSION TOUCH =====
    if (activeExercise.id === 'sadness_self_compassion') {
      const compassionSteps = [
        { text: "Place one hand on your heart, one on your belly", duration: "Take a moment" },
        { text: "Feel the warmth and gentle pressure", duration: "Breathe slowly" },
        { text: "Say: 'This is a moment of suffering'", duration: "Acknowledge" },
        { text: "Say: 'Suffering is part of life'", duration: "Normalize" },
        { text: "Say: 'May I be kind to myself'", duration: "Compassion" },
        { text: "Say: 'May I give myself what I need'", duration: "Care" }
      ];

      return (
        <div className="space-y-4">
          <div className="p-8 bg-gradient-to-br from-pink-500/10 to-rose-500/10 rounded-lg border border-pink-500/20 text-center">
            <div className="text-7xl mb-6">
              {exerciseStep < compassionSteps.length ? '🤗' : '💖'}
            </div>
            <h4 className="font-medium mb-3 text-xl">
              {exerciseStep < compassionSteps.length 
                ? compassionSteps[exerciseStep].duration
                : "You've shown yourself compassion"}
            </h4>
            <p className="text-2xl italic mb-8 text-therapeutic">
              {exerciseStep < compassionSteps.length 
                ? `"${compassionSteps[exerciseStep].text}"`
                : "Remember: You deserve kindness"}
            </p>

            <Progress value={((exerciseStep + 1) / compassionSteps.length) * 100} className="h-2 mb-6" />

            {exerciseStep < compassionSteps.length ? (
              <Button 
                onClick={() => setExerciseStep(exerciseStep + 1)} 
                className="bg-gradient-to-r from-pink-500 to-rose-500 w-full h-12"
              >
                {exerciseStep < compassionSteps.length - 1 ? 'Next →' : 'Complete ✨'}
              </Button>
            ) : (
              <Button onClick={closeExerciseModal} className="bg-gradient-to-r from-pink-500 to-rose-500 w-full h-12">
                Finish
              </Button>
            )}
          </div>
        </div>
      );
    }

    // ===== GENTLE MOVEMENT =====
    if (activeExercise.id === 'sadness_movement') {
      const movementSteps = [
        "Stand up slowly and feel your feet on the ground",
        "Roll your shoulders back 5 times",
        "Take 5 mindful steps around the room",
        "Notice 3 things you can see",
        "Stretch your arms up to the sky",
        "Take a deep breath and smile"
      ];

      return (
        <div className="space-y-4">
          <div className="p-6 bg-gradient-to-br from-green-500/10 to-emerald-500/10 rounded-lg border border-green-500/20">
            <div className="text-center mb-6">
              <div className="text-6xl mb-4">🚶</div>
              <h4 className="text-xl font-medium mb-2">Step {exerciseStep + 1}</h4>
              <p className="text-lg">{movementSteps[exerciseStep]}</p>
            </div>

            <Progress value={((exerciseStep + 1) / movementSteps.length) * 100} className="h-2 mb-6" />

            {exerciseStep < movementSteps.length - 1 ? (
              <Button 
                onClick={() => setExerciseStep(exerciseStep + 1)}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-500 h-12"
              >
                Next Movement →
              </Button>
            ) : (
              <Button 
                onClick={closeExerciseModal}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-500 h-12"
              >
                Complete ✨
              </Button>
            )}
          </div>
        </div>
      );
    }

    // ===== THREE GOOD THINGS - WITH VOICE + QUICK SELECT =====
    if (activeExercise.id === 'sadness_gratitude') {
      return (
        <div className="space-y-4">
          <div className="p-5 bg-gradient-to-br from-yellow-500/10 to-amber-500/10 rounded-lg border border-yellow-500/20">
            <h4 className="font-medium mb-4 text-lg">Find three small lights in your day</h4>
            <p className="text-sm text-muted-foreground mb-6">
              Even tiny things count: a warm cup of tea, sunlight, a kind word...
            </p>

            <div className="space-y-3 mb-6">
              {cognitiveItems.map((item, idx) => (
                <div key={idx} className="flex items-start gap-3 p-4 bg-card/50 rounded-lg border border-yellow-500/20 animate-fade-in">
                  <Sparkles className="h-5 w-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            {cognitiveItems.length < 3 ? (
              <>
                <VoiceInput
                  value={cognitiveInput}
                  onChange={setCognitiveInput}
                  onTranscript={(text) => {
                    setCognitiveInput(text);
                    setTimeout(() => {
                      if (text.trim()) {
                        addCognitiveItem();
                        setCognitiveInput('');
                      }
                    }, 100);
                  }}
                  onQuickSelect={(option) => {
                    setCognitiveInput(option);
                    setTimeout(() => {
                      addCognitiveItem();
                      setCognitiveInput('');
                    }, 100);
                  }}
                  quickOptions={commonGratitude}
                  placeholder={`Good thing #${cognitiveItems.length + 1}...`}
                />

                <Button 
                  onClick={() => {
                    if (cognitiveInput.trim()) {
                      addCognitiveItem();
                      setCognitiveInput('');
                    }
                  }} 
                  className="w-full bg-yellow-500 hover:bg-yellow-600 h-12 mt-3" 
                  disabled={!cognitiveInput.trim()}
                >
                  Add ({cognitiveItems.length}/3)
                </Button>
              </>
            ) : (
              <div className="text-center">
                <p className="text-lg font-medium mb-4">You found light in the darkness 🌟</p>
                <Button onClick={closeExerciseModal} className="w-full bg-yellow-500 hover:bg-yellow-600 h-12">
                  Complete
                </Button>
              </div>
            )}
          </div>
        </div>
      );
    }

    // ===== BRAIN DUMP - FIXED =====
    if (activeExercise.id === 'stress_brain_dump') {
      return (
        <div className="space-y-4">
          <div className="p-5 bg-card/50 rounded-lg">
            <h4 className="font-medium mb-4 text-lg">Write EVERYTHING on your mind</h4>
            <p className="text-sm text-muted-foreground mb-4">
              No filtering. No judging. Just get it all out.
            </p>
            <textarea
              value={cognitiveInput}
              onChange={(e) => setCognitiveInput(e.target.value)}
              placeholder="Start writing... let it flow..."
              className="w-full px-4 py-3 rounded-md border border-border/50 bg-background/50 min-h-[250px] focus:outline-none focus:border-therapeutic focus:ring-2 focus:ring-therapeutic/20"
              autoFocus
            />
            <div className="flex justify-between items-center mt-4">
              <span className="text-sm text-muted-foreground">
                {cognitiveInput.length} characters
              </span>
              <Button 
                onClick={() => {
                  if (cognitiveInput.length >= 20) {
                    toast({
                      title: "Brain dumped!",
                      description: "Now your mind has space to think clearly."
                    });
                    closeExerciseModal();
                  }
                }}
                disabled={cognitiveInput.length < 20}
                className="bg-purple-500 hover:bg-purple-600 h-12 px-6"
              >
                Done Dumping
              </Button>
            </div>
          </div>
        </div>
      );
    }

    // ===== PRIORITY MATRIX =====
    if (activeExercise.id === 'stress_priority_matrix') {
      const categories = [
        { id: 'urgent_important', title: 'Urgent & Important', color: 'red', emoji: '🔥' },
        { id: 'not_urgent_important', title: 'Important (Not Urgent)', color: 'blue', emoji: '⭐' },
        { id: 'urgent_not_important', title: 'Urgent (Not Important)', color: 'yellow', emoji: '⚡' },
        { id: 'neither', title: 'Neither (Delete/Delegate)', color: 'gray', emoji: '🗑️' }
      ];

      return (
        <div className="space-y-4">
          <div className="p-5 bg-card/50 rounded-lg">
            <h4 className="font-medium mb-4 text-lg">Sort your tasks by priority</h4>

            {exerciseStep === 0 ? (
              <>
                <p className="text-sm text-muted-foreground mb-4">List all tasks on your mind:</p>
                <VoiceInput
                  value={cognitiveInput}
                  onChange={setCognitiveInput}
                  onTranscript={(text) => setCognitiveInput(text)}
                  placeholder="Enter a task..."
                />
                <Button 
                  onClick={() => {
                    if (cognitiveInput.trim()) {
                      setCognitiveItems([...cognitiveItems, { task: cognitiveInput, category: null }]);
                      setCognitiveInput('');
                    }
                  }}
                  className="w-full mt-3"
                  disabled={!cognitiveInput.trim()}
                >
                  Add Task
                </Button>
                {cognitiveItems.length > 0 && (
                  <Button 
                    onClick={() => setExerciseStep(1)}
                    className="w-full mt-3 bg-therapeutic"
                  >
                    Categorize Tasks ({cognitiveItems.length})
                  </Button>
                )}
              </>
            ) : (
              <div className="space-y-4">
                <p className="text-sm">Task: <strong>{cognitiveItems[exerciseStep - 1]?.task}</strong></p>
                <div className="grid grid-cols-2 gap-3">
                  {categories.map(cat => (
                    <Button
                      key={cat.id}
                      onClick={() => {
                        const updated = [...cognitiveItems];
                        updated[exerciseStep - 1].category = cat.id;
                        setCognitiveItems(updated);
                        if (exerciseStep < cognitiveItems.length) {
                          setExerciseStep(exerciseStep + 1);
                        } else {
                          toast({ title: "Tasks organized!", description: "Now focus on urgent & important first." });
                          closeExerciseModal();
                        }
                      }}
                      className={`h-20 flex flex-col items-center justify-center bg-${cat.color}-500/10 hover:bg-${cat.color}-500/20 border border-${cat.color}-500/30`}
                    >
                      <span className="text-2xl mb-1">{cat.emoji}</span>
                      <span className="text-xs text-center">{cat.title}</span>
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      );
    }

    // ===== BODY SCAN =====
    if (activeExercise.id === 'stress_body_scan') {
      const scanParts = [
        "Head and face",
        "Neck and shoulders",
        "Arms and hands",
        "Chest and back",
        "Stomach and hips",
        "Legs and feet"
      ];

      return (
        <div className="space-y-4">
          <div className="p-6 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 rounded-lg border border-indigo-500/20">
            <div className="text-center mb-6">
              <div className="text-6xl mb-4">🧘</div>
              <h4 className="text-xl font-medium mb-2">{scanParts[exerciseStep]}</h4>
              <p className="text-muted-foreground">Notice any tension or sensations here. Breathe into this area.</p>
            </div>

            <Progress value={((exerciseStep + 1) / scanParts.length) * 100} className="h-2 mb-6" />

            {exerciseStep < scanParts.length - 1 ? (
              <Button 
                onClick={() => setExerciseStep(exerciseStep + 1)}
                className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 h-12"
              >
                Next Area →
              </Button>
            ) : (
              <Button 
                onClick={closeExerciseModal}
                className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 h-12"
              >
                Complete ✨
              </Button>
            )}
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-card/50">
      {/* Header */}
      <header className="p-4 border-b border-border/50 bg-card/30 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => navigate('/dashboard')}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-therapeutic to-accent flex items-center justify-center">
                <Heart className="h-4 w-4 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-semibold">Quick Rehab</h1>
                <p className="text-xs text-muted-foreground">Immediate relief tools</p>
              </div>
            </div>
          </div>
          
          <Button variant="ghost" size="sm" onClick={() => navigate('/breakdown-library')}>
            <Library className="h-4 w-4 mr-2" />
            History
          </Button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto p-6 space-y-6">
        {/* Emergency Notice */}
        <Card className="border-destructive/30 bg-destructive/5">
          <CardContent className="p-4">
            <p className="text-sm font-medium mb-2 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Crisis? Get immediate help
            </p>
            <div className="text-xs text-muted-foreground space-y-1 ml-6">
              <div>• Crisis Text: HOME to 741741</div>
              <div>• Suicide Prevention: 988</div>
              <div>• Emergency: 911</div>
            </div>
          </CardContent>
        </Card>

        {!selectedScenario ? (
          /* Scenario Selection */
          <Card className="card-mindful">
            <CardHeader>
              <CardTitle>What are you experiencing?</CardTitle>
              <p className="text-sm text-muted-foreground">
                Choose your current state to get specific help
              </p>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                {breakdownScenarios.map((scenario) => (
                  <Card 
                    key={scenario.id}
                    className="cursor-pointer border-2 border-border/50 hover:border-therapeutic/50 hover:shadow-lg transition-all"
                    onClick={() => setSelectedScenario(scenario)}
                  >
                    <CardContent className="p-6 text-center space-y-3">
                      <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-therapeutic/20 to-accent/20 flex items-center justify-center">
                        {React.createElement(scenario.icon, { className: "h-8 w-8 text-therapeutic" })}
                      </div>
                      <h3 className="font-semibold text-lg">{scenario.title}</h3>
                      <p className="text-sm text-muted-foreground">{scenario.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        ) : (
          /* Active Session */
          <Card className="card-mindful">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  {React.createElement(selectedScenario.icon, { className: "h-5 w-5 text-therapeutic" })}
                  {selectedScenario.title}
                </CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setSelectedScenario(null)}>
                  ← Change
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Exercise Selection */}
              <div className="space-y-4">
                <h3 className="font-medium">Relief exercises for you:</h3>
                <div className="grid gap-3">
                  {selectedScenario.exercises.map((exercise) => (
                    <Card 
                      key={exercise.id}
                      className="p-4 border border-border/50 hover:border-therapeutic/30 transition-all cursor-pointer hover:shadow-md"
                      onClick={() => startExercise(exercise)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3 flex-1">
                          <div className={`w-12 h-12 rounded-full bg-${exercise.color}-500/20 flex items-center justify-center flex-shrink-0`}>
                            {React.createElement(exercise.icon, { className: `h-6 w-6 text-${exercise.color}-500` })}
                          </div>
                          <div>
                            <h4 className="font-medium mb-1">{exercise.title}</h4>
                            <p className="text-sm text-muted-foreground">{exercise.description}</p>
                          </div>
                        </div>
                        <Button size="sm" className="ml-3">
                          <PlayCircle className="h-4 w-4 mr-2" />
                          Start
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Sound Therapy Section */}
              <div className="pt-6 border-t border-border/30">
                <SoundPlayer 
                  sounds={soundTherapy[selectedScenario.id as keyof typeof soundTherapy] || []}
                  onSoundUsed={(name) => {
                    if (!copingUsed.includes(`Sound: ${name}`)) {
                      setCopingUsed([...copingUsed, `Sound: ${name}`]);
                    }
                  }}
                />
              </div>

              {/* Journal Section */}
              <div className="space-y-4 pt-6 border-t">
                <h3 className="font-medium">Express Yourself</h3>
                <Textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="How are you feeling? What's on your mind?"
                  className="min-h-[100px] bg-input/30 border-border/50 focus:border-therapeutic"
                />

                <div className="flex items-center justify-between p-3 bg-card/50 rounded-lg">
                  <span className="text-sm">{isRecording ? 'Recording...' : 'Voice input'}</span>
                  <Button variant="outline" size="sm" onClick={toggleRecording}>
                    {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                  </Button>
                </div>

                <Select value={intensity} onValueChange={setIntensity}>
                  <SelectTrigger>
                    <SelectValue placeholder="Intensity level?" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">1-3 Mild</SelectItem>
                    <SelectItem value="moderate">4-6 Moderate</SelectItem>
                    <SelectItem value="high">7-8 High</SelectItem>
                    <SelectItem value="severe">9-10 Severe</SelectItem>
                  </SelectContent>
                </Select>

                <div className="flex justify-between items-center pt-4 border-t">
                  <p className="text-xs text-muted-foreground">
                    {copingUsed.length > 0 && `Used: ${copingUsed.slice(0, 2).join(', ')}${copingUsed.length > 2 ? '...' : ''}`}
                  </p>
                  <Button onClick={handleSave} disabled={!content.trim()} className="btn-therapeutic">
                    Save Entry
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Exercise Modal */}
      <Dialog open={exerciseModalOpen} onOpenChange={setExerciseModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl">
              {activeExercise && React.createElement(activeExercise.icon, { className: "h-6 w-6 text-therapeutic" })}
              {activeExercise?.title}
            </DialogTitle>
            <DialogDescription>
              {activeExercise?.description}
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            {renderExerciseContent()}
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button variant="outline" onClick={closeExerciseModal}>
              Close Exercise
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BreakdownBox;
