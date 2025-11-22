'use client';

import { useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { MicrophoneButton } from '@/components/ui/microphone-button';
import { ClearButton } from '@/components/ui/clear-button';
import { motion } from 'framer-motion';

interface SkillsInputProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

export function SkillsInput({ value, onChange, error }: SkillsInputProps) {
  const [transcriptionError, setTranscriptionError] = useState<string>('');
  const [liveTranscription, setLiveTranscription] = useState<string>('');

  const handleTranscription = (transcribedText: string) => {
    // Append transcribed text to existing skills
    const newValue = value ? `${value}\n${transcribedText}` : transcribedText;
    onChange(newValue);
    setTranscriptionError('');
    setLiveTranscription(''); // Clear live transcription
  };

  const handleLiveTranscription = (liveText: string) => {
    // Show live transcription as user speaks
    setLiveTranscription(liveText);
  };

  const handleTranscriptionError = (error: string) => {
    setTranscriptionError(error);
    // Clear error after 5 seconds
    setTimeout(() => setTranscriptionError(''), 5000);
  };

  const handleClear = () => {
    onChange('');
    setLiveTranscription('');
    setTranscriptionError('');
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: 0.1 }}
    >
      <div className="relative">
        <div className="relative">
          <Textarea
            label="Your Skills"
            placeholder="Enter all your skills (technical, soft skills, tools, frameworks, etc.)"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            rows={12}
            error={error}
            className="min-h-[300px] w-full pr-12"
          />
          
          {/* Live transcription overlay */}
          {liveTranscription && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute bottom-2 left-2 right-14 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-md p-2"
            >
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-blue-700 dark:text-blue-300 font-medium">
                  Live: {liveTranscription}
                </span>
              </div>
            </motion.div>
          )}
        </div>
        
        {/* Microphone and Clear buttons positioned in top-right corner of textarea */}
        <div className="absolute top-8 right-3 z-10 flex items-center space-x-2">
          <ClearButton
            onClear={handleClear}
            disabled={!value && !liveTranscription}
            size="md"
          />
          <MicrophoneButton
            onTranscription={handleTranscription}
            onLiveTranscription={handleLiveTranscription}
            onError={handleTranscriptionError}
          />
        </div>
      </div>

      {/* Transcription error message */}
      {transcriptionError && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="mt-2 p-2 bg-red-50 border border-red-200 rounded-md"
        >
          <p className="text-sm text-red-600">
            {transcriptionError}
          </p>
        </motion.div>
      )}

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mt-2 text-sm text-gray-500"
      >
        Include technical skills, programming languages, frameworks, tools, soft skills, certifications, and any other relevant abilities.
        <br />
        <span className="text-blue-600 dark:text-blue-400">
          💡 Tip: Click the microphone icon to speak your skills. You&apos;ll see live transcription as you speak!
        </span>
        <br />
        <span className="text-sm text-gray-400">
          • Whisper (OpenAI): Higher accuracy, requires API key and billing setup
          <br />
          • Browser: Built-in speech recognition, works without API key
          <br />
          💡 <strong>Tip:</strong> Speak clearly and pause between different skills for better accuracy. Live transcription works with browser speech recognition.
        </span>
      </motion.p>
    </motion.div>
  );
}
