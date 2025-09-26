import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface VoiceRecorderProps {
  open: boolean;
  onClose: () => void;
  onSave: (audioBlob: Blob) => void;
}

export default function VoiceRecorder({
  open,
  onClose,
  onSave,
}: VoiceRecorderProps) {
  const [seconds, setSeconds] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(
    null
  );
  const [chunks, setChunks] = useState<Blob[]>([]);

  useEffect(() => {
    if (open) {
      setSeconds(0);
      setChunks([]);
      navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
        const recorder = new MediaRecorder(stream);
        setMediaRecorder(recorder);
        recorder.start();

        recorder.ondataavailable = (e) =>
          setChunks((prev) => [...prev, e.data]);

        intervalRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
      });
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
  }, [open]);

  const handleStop = () => {
    if (mediaRecorder) {
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/webm" });
        onSave(blob);
      };
      mediaRecorder.stop();
    }
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <div className="fixed inset-0 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center text-white">
        {/* Timer */}
        <div className="text-4xl font-mono mb-12">
          {String(Math.floor(seconds / 60)).padStart(2, "0")}:
          {String(seconds % 60).padStart(2, "0")}
        </div>

        {/* Recording animation */}
        <motion.div
          className="w-36 h-36 rounded-full bg-red-500"
          animate={{ scale: [1, 1.3, 1], opacity: [1, 0.7, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />

        {/* Actions */}
        <div className="flex gap-6 mt-20">
          <Button
            onClick={onClose}
            className="bg-gray-600 hover:bg-gray-500 px-8 py-3 text-lg rounded-full"
          >
            Cancel
          </Button>
          <Button
            onClick={handleStop}
            className="bg-red-600 hover:bg-red-500 px-8 py-3 text-lg rounded-full"
          >
            Stop & Save
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
