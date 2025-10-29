import { useState, useEffect } from "react";
import { Mic, MicOff, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface VoiceAssistantProps {
  onTaskCreated: (task: { title: string; description: string }) => void;
}

const VoiceAssistant = ({ onTaskCreated }: VoiceAssistantProps) => {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState("");
  const { toast } = useToast();

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.9;
      utterance.pitch = 1.1;
      
      // Try to find a female voice
      const voices = window.speechSynthesis.getVoices();
      const femaleVoice = voices.find(voice => 
        voice.name.toLowerCase().includes('female') || 
        voice.name.toLowerCase().includes('samantha') ||
        voice.name.toLowerCase().includes('victoria')
      );
      if (femaleVoice) {
        utterance.voice = femaleVoice;
      }
      
      setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      
      window.speechSynthesis.speak(utterance);
    }
  };

  const startListening = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      toast({
        title: "Not Supported",
        description: "Voice recognition is not supported in your browser.",
        variant: "destructive",
      });
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
      setTranscript("");
    };

    recognition.onresult = (event: any) => {
      const current = event.resultIndex;
      const transcript = event.results[current][0].transcript;
      setTranscript(transcript);
      
      if (event.results[current].isFinal) {
        handleTaskInput(transcript);
      }
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
      toast({
        title: "Error",
        description: "Could not understand. Please try again.",
        variant: "destructive",
      });
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  const handleTaskInput = (transcript: string) => {
    if (transcript.trim()) {
      onTaskCreated({
        title: transcript,
        description: "",
      });
      
      speak(`Got it! I've added "${transcript}" to your tasks.`);
      
      toast({
        title: "Task Added",
        description: transcript,
      });
    }
  };

  // Load voices on mount
  useEffect(() => {
    if ('speechSynthesis' in window) {
      // Load voices
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
  }, []);

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Voice Button */}
      <div className="relative">
        <Button
          size="lg"
          onClick={startListening}
          disabled={isListening || isSpeaking}
          className={`
            h-24 w-24 rounded-full bg-gradient-to-br from-primary to-accent
            hover:shadow-[var(--shadow-glow)] transition-all duration-300
            ${isListening ? 'animate-listening-pulse' : ''}
            ${isSpeaking ? 'animate-pulse-glow' : ''}
          `}
        >
          {isSpeaking ? (
            <Volume2 className="h-10 w-10 text-primary-foreground" />
          ) : isListening ? (
            <MicOff className="h-10 w-10 text-primary-foreground animate-pulse" />
          ) : (
            <Mic className="h-10 w-10 text-primary-foreground" />
          )}
        </Button>
        
        {/* Glow effect when active */}
        {(isListening || isSpeaking) && (
          <div className="absolute inset-0 rounded-full bg-primary/20 blur-xl -z-10 animate-pulse-glow" />
        )}
      </div>

      {/* Status Text */}
      <div className="text-center min-h-[60px]">
        {isListening && (
          <p className="text-lg font-medium text-primary animate-pulse">
            I'm listening...
          </p>
        )}
        {isSpeaking && (
          <p className="text-lg font-medium text-accent">
            Speaking...
          </p>
        )}
        {transcript && !isListening && !isSpeaking && (
          <p className="text-sm text-muted-foreground">
            "{transcript}"
          </p>
        )}
        {!isListening && !isSpeaking && !transcript && (
          <p className="text-muted-foreground">
            Tap the mic to speak to Aval
          </p>
        )}
      </div>
    </div>
  );
};

export default VoiceAssistant;
