'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Loader2, Wifi, WifiOff } from 'lucide-react';
import { AudioRecorder, WhisperService } from '@/lib/whisper';
import { BrowserSpeechRecognition, LiveTranscriptionCallbacks } from '@/lib/speech-recognition';

interface MicrophoneButtonProps {
  onTranscription: (text: string) => void;
  onLiveTranscription?: (text: string) => void; // For live/interim results
  onError?: (error: string) => void;
  disabled?: boolean;
  className?: string;
}

export function MicrophoneButton({ 
  onTranscription, 
  onLiveTranscription,
  onError, 
  disabled = false,
  className = '' 
}: MicrophoneButtonProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const [useWhisper, setUseWhisper] = useState(true);
  const [whisperAvailable, setWhisperAvailable] = useState(false);
  const [recordingStartTime, setRecordingStartTime] = useState<number>(0);
  const [recordingDuration, setRecordingDuration] = useState<number>(0);
  const audioRecorderRef = useRef<AudioRecorder | null>(null);
  const speechRecognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  // Check if recording is supported on mount
  useEffect(() => {
    // Only check on client side
    if (typeof window !== 'undefined') {
      const whisperSupported = WhisperService.isRecordingSupported();
      const browserSupported = BrowserSpeechRecognition.isSupported();
      
      setIsSupported(whisperSupported || browserSupported);
      setWhisperAvailable(whisperSupported);
      
      // Initialize browser speech recognition as fallback
      if (browserSupported) {
        speechRecognitionRef.current = new BrowserSpeechRecognition();
      }
    }
  }, []);

  // Update recording duration while recording
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording && recordingStartTime > 0) {
      interval = setInterval(() => {
        setRecordingDuration(Math.floor((Date.now() - recordingStartTime) / 1000));
      }, 100);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRecording, recordingStartTime]);

  const handleStartRecording = async () => {
    try {
      if (!isSupported) {
        onError?.('Audio recording is not supported in this browser');
        return;
      }

      // Try Whisper first if available, otherwise use browser speech recognition
      if (useWhisper && whisperAvailable) {
        const recorder = new AudioRecorder();
        audioRecorderRef.current = recorder;
        
        await recorder.startRecording();
        setIsRecording(true);
        setRecordingStartTime(Date.now());
        setRecordingDuration(0);
      } else if (speechRecognitionRef.current) {
        // Use browser speech recognition with live transcription
        setIsRecording(true);
        
        const callbacks: LiveTranscriptionCallbacks = {
          onInterimResult: (text: string) => {
            // Show live transcription as user speaks
            onLiveTranscription?.(text);
          },
          onFinalResult: (text: string) => {
            // Add final result to the skills
            onTranscription(text);
          },
          onError: (error: string) => {
            onError?.(error);
            setIsRecording(false);
          },
          onStart: () => {
            // Recording started
          },
          onEnd: () => {
            setIsRecording(false);
          }
        };
        
        speechRecognitionRef.current.startLiveRecognition(callbacks);
      } else {
        onError?.('No speech recognition method available');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to start recording';
      onError?.(errorMessage);
      setIsRecording(false);
      setIsTranscribing(false);
    }
  };

  const handleStopRecording = async () => {
    try {
      // Handle browser speech recognition stop
      if (speechRecognitionRef.current && speechRecognitionRef.current.isRecognizing()) {
        speechRecognitionRef.current.stopRecognition();
        return;
      }

      if (!audioRecorderRef.current) return;

      // Check minimum recording duration (at least 1 second)
      const recordingDuration = Date.now() - recordingStartTime;
      if (recordingDuration < 1000) {
        onError?.('Please record for at least 1 second for better accuracy.');
        audioRecorderRef.current.cancelRecording();
        setIsRecording(false);
        return;
      }

      const audioBlob = await audioRecorderRef.current.stopRecording();
      setIsRecording(false);
      setIsTranscribing(true);

      // Get OpenAI API key from environment
      const apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY;
      if (!apiKey) {
        throw new Error('OpenAI API key not found. Please set NEXT_PUBLIC_OPENAI_API_KEY in your environment variables.');
      }

      const whisperService = new WhisperService(apiKey);
      const result = await whisperService.transcribeAudio(audioBlob);

      if (result.success && result.text.trim()) {
        onTranscription(result.text.trim());
      } else if (result.success && !result.text.trim()) {
        onError?.('No speech was detected. Please try speaking louder or closer to the microphone.');
      } else {
        // Check if it's a quota/billing error
        if (result.error?.includes('quota') || result.error?.includes('billing')) {
          onError?.('OpenAI API quota exceeded. Please check your billing settings or use browser speech recognition.');
          // Automatically switch to browser speech recognition for next time
          setUseWhisper(false);
        } else {
          onError?.(result.error || 'Transcription failed');
        }
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to transcribe audio';
      onError?.(errorMessage);
    } finally {
      setIsTranscribing(false);
      setRecordingDuration(0);
      setRecordingStartTime(0);
      audioRecorderRef.current = null;
    }
  };

  const handleClick = () => {
    if (isRecording) {
      handleStopRecording();
    } else {
      handleStartRecording();
    }
  };

  const toggleSpeechMethod = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (whisperAvailable && BrowserSpeechRecognition.isSupported()) {
      setUseWhisper(!useWhisper);
    }
  };

  if (!isSupported) {
    return null;
  }

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      disabled={disabled || isTranscribing}
      className={`
        relative flex items-center justify-center w-10 h-10 rounded-full
        transition-all duration-200 ease-in-out
        ${isRecording 
          ? 'bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/25' 
          : 'bg-gray-100 hover:bg-gray-200 text-gray-600 dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-gray-300'
        }
        ${disabled || isTranscribing ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
      whileHover={{ scale: disabled || isTranscribing ? 1 : 1.05 }}
      whileTap={{ scale: disabled || isTranscribing ? 1 : 0.95 }}
      animate={isRecording ? { scale: [1, 1.1, 1] } : {}}
      transition={isRecording ? { duration: 1, repeat: Infinity } : {}}
    >
      <AnimatePresence mode="wait">
        {isTranscribing ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
          >
            <Loader2 className="w-5 h-5 animate-spin" />
          </motion.div>
        ) : (
          <motion.div
            key="mic"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
          >
            {isRecording ? (
              <MicOff className="w-5 h-5" />
            ) : (
              <Mic className="w-5 h-5" />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Recording indicator */}
      {isRecording && (
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-red-500"
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
        />
      )}

      {/* Recording duration display */}
      {isRecording && recordingDuration > 0 && (
        <div className="absolute -top-8 left-1/2 transform -translate-x-1/2">
          <div className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
            {recordingDuration}s
          </div>
        </div>
      )}

      {/* Speech recognition method indicator */}
      <div 
        className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 cursor-pointer hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
        onClick={toggleSpeechMethod}
        title={whisperAvailable && BrowserSpeechRecognition.isSupported() ? "Click to switch between Whisper and Browser speech recognition" : ""}
      >
        <div className="flex items-center space-x-1 text-xs text-gray-500">
          {useWhisper && whisperAvailable ? (
            <>
              <Wifi className="w-3 h-3" />
              <span>Whisper</span>
            </>
          ) : (
            <>
              <WifiOff className="w-3 h-3" />
              <span>Browser</span>
            </>
          )}
        </div>
      </div>
    </motion.button>
  );
}
